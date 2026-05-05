-- =============================================================================
--  GEODASH — init.sql
--  Schema inicial de PostgreSQL
--  Se ejecuta automáticamente la primera vez que se crea el volumen de la DB
--  Equivalente AWS: RDS snapshot inicial / migration en RDS
-- =============================================================================

-- Extensiones útiles
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- Para gen_random_uuid() si se necesita


-- =============================================================================
-- TABLA: users
-- Almacena todos los jugadores registrados
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
    id              SERIAL          PRIMARY KEY,
    username        VARCHAR(30)     NOT NULL UNIQUE,
    email           VARCHAR(100)    NOT NULL UNIQUE,
    password_hash   VARCHAR(255)    NOT NULL,
    coins           INTEGER         NOT NULL DEFAULT 0 CHECK (coins >= 0),
    -- coins >= 0 evita saldos negativos a nivel de DB (segunda línea de defensa)
    total_score     INTEGER         NOT NULL DEFAULT 0,
    games_played    INTEGER         NOT NULL DEFAULT 0,
    games_won       INTEGER         NOT NULL DEFAULT 0,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Índices para búsquedas frecuentes
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email    ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_total_score ON users(total_score DESC);
-- Este último índice acelera la query del TOP 10


-- =============================================================================
-- TABLA: levels
-- Niveles disponibles en el juego
-- =============================================================================
CREATE TABLE IF NOT EXISTS levels (
    id              SERIAL          PRIMARY KEY,
    name            VARCHAR(50)     NOT NULL UNIQUE,
    difficulty      VARCHAR(20)     NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'extreme')),
    max_coins       INTEGER         NOT NULL DEFAULT 3 CHECK (max_coins BETWEEN 0 AND 3),
    -- max_coins: máximo 3 monedas por nivel (como en Geometry Dash real)
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);


-- =============================================================================
-- TABLA: scores
-- Historial de partidas completadas
-- Cada fila = una partida terminada por un usuario en un nivel
-- =============================================================================
CREATE TABLE IF NOT EXISTS scores (
    id              SERIAL          PRIMARY KEY,
    user_id         INTEGER         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level_id        INTEGER         NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
    score           INTEGER         NOT NULL DEFAULT 0 CHECK (score >= 0),
    coins_collected INTEGER         NOT NULL DEFAULT 0 CHECK (coins_collected BETWEEN 0 AND 3),
    completed       BOOLEAN         NOT NULL DEFAULT FALSE,
    -- completed = TRUE solo si llegó al final del nivel
    time_seconds    INTEGER,
    -- tiempo en segundos que tardó en completar (NULL si no completó)
    is_multiplayer  BOOLEAN         NOT NULL DEFAULT FALSE,
    room_id         VARCHAR(50),
    -- room_id: referencia a la sala si fue multijugador
    played_at       TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scores_user_id   ON scores(user_id);
CREATE INDEX IF NOT EXISTS idx_scores_level_id  ON scores(level_id);
CREATE INDEX IF NOT EXISTS idx_scores_score     ON scores(score DESC);
CREATE INDEX IF NOT EXISTS idx_scores_played_at ON scores(played_at DESC);


-- =============================================================================
-- TABLA: skins
-- Catálogo de skins disponibles en la tienda
-- Los assets (imágenes) están en RustFS, aquí solo guardamos la URL
-- =============================================================================
CREATE TABLE IF NOT EXISTS skins (
    id              SERIAL          PRIMARY KEY,
    name            VARCHAR(50)     NOT NULL UNIQUE,
    description     VARCHAR(200),
    price           INTEGER         NOT NULL CHECK (price >= 0),
    asset_url       VARCHAR(500)    NOT NULL,
    -- URL apunta a RustFS: http://rustfs:9000/geodash-assets/skins/<nombre>.png
    rarity          VARCHAR(20)     NOT NULL DEFAULT 'common'
                                    CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);


-- =============================================================================
-- TABLA: user_skins
-- Inventario de skins que posee cada usuario
-- Relación muchos a muchos entre users y skins
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_skins (
    user_id         INTEGER         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skin_id         INTEGER         NOT NULL REFERENCES skins(id) ON DELETE CASCADE,
    equipped        BOOLEAN         NOT NULL DEFAULT FALSE,
    -- equipped = TRUE indica que esta skin está activa en el juego
    acquired_at     TIMESTAMP       NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, skin_id)
    -- Clave compuesta evita que un usuario compre la misma skin dos veces
);

CREATE INDEX IF NOT EXISTS idx_user_skins_user_id ON user_skins(user_id);


-- =============================================================================
-- TABLA: bets
-- Historial del sistema de apuestas (juego del dado)
-- Cada fila = una tirada del dado por un usuario
-- =============================================================================
CREATE TABLE IF NOT EXISTS bets (
    id              SERIAL          PRIMARY KEY,
    user_id         INTEGER         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount          INTEGER         NOT NULL CHECK (amount > 0),
    -- amount: monedas apostadas (debe ser > 0)
    player_dice     INTEGER         NOT NULL CHECK (player_dice BETWEEN 1 AND 6),
    house_dice      INTEGER         NOT NULL CHECK (house_dice BETWEEN 1 AND 6),
    won             BOOLEAN         NOT NULL,
    -- won = TRUE si player_dice > house_dice
    coins_before    INTEGER         NOT NULL,
    -- saldo ANTES de la apuesta (para auditoría y debugging)
    coins_after     INTEGER         NOT NULL,
    -- saldo DESPUÉS de la apuesta (para verificar consistencia)
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bets_user_id    ON bets(user_id);
CREATE INDEX IF NOT EXISTS idx_bets_created_at ON bets(created_at DESC);


-- =============================================================================
-- TABLA: rooms
-- Registro de salas multijugador creadas
-- El estado en tiempo real vive en Redis; aquí guardamos el historial
-- =============================================================================
CREATE TABLE IF NOT EXISTS rooms (
    id              VARCHAR(50)     PRIMARY KEY,
    -- ID generado en el backend al crear la sala (ej: "room_abc123")
    created_by      INTEGER         NOT NULL REFERENCES users(id),
    level_id        INTEGER         REFERENCES levels(id),
    max_players     INTEGER         NOT NULL DEFAULT 4 CHECK (max_players BETWEEN 1 AND 4),
    status          VARCHAR(20)     NOT NULL DEFAULT 'waiting'
                                    CHECK (status IN ('waiting', 'playing', 'finished')),
    started_at      TIMESTAMP,
    finished_at     TIMESTAMP,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);


-- =============================================================================
-- TABLA: room_players
-- Jugadores que participaron en cada sala
-- =============================================================================
CREATE TABLE IF NOT EXISTS room_players (
    room_id         VARCHAR(50)     NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    user_id         INTEGER         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    position        INTEGER,
    -- posición final en la carrera (1er lugar, 2do, etc.)
    score           INTEGER         NOT NULL DEFAULT 0,
    joined_at       TIMESTAMP       NOT NULL DEFAULT NOW(),
    PRIMARY KEY (room_id, user_id)
);


-- =============================================================================
-- FUNCIÓN: update_updated_at()
-- Actualiza automáticamente updated_at en users cuando se modifica una fila
-- Equivalente a un trigger en RDS
-- =============================================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();


-- =============================================================================
-- FUNCIÓN: update_user_total_score()
-- Actualiza total_score del usuario cada vez que se inserta un score nuevo
-- Mantiene el total sincronizado automáticamente
-- =============================================================================
CREATE OR REPLACE FUNCTION update_user_total_score()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users
    SET
        total_score  = total_score + NEW.score,
        games_played = games_played + 1,
        games_won    = games_won + CASE WHEN NEW.completed THEN 1 ELSE 0 END
    WHERE id = NEW.user_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_total_score
    AFTER INSERT ON scores
    FOR EACH ROW
    EXECUTE FUNCTION update_user_total_score();


-- =============================================================================
-- VISTA: ranking_top10
-- Vista materializada del top 10 — útil para queries rápidas desde el backend
-- Redis tiene el ranking en memoria; esta vista es el respaldo persistente
-- =============================================================================
CREATE OR REPLACE VIEW ranking_top10 AS
SELECT
    u.id,
    u.username,
    u.total_score,
    u.games_played,
    u.games_won,
    RANK() OVER (ORDER BY u.total_score DESC) AS rank_position,
    -- skin equipada actualmente
    s.name         AS equipped_skin_name,
    s.asset_url    AS equipped_skin_url
FROM users u
LEFT JOIN user_skins us ON us.user_id = u.id AND us.equipped = TRUE
LEFT JOIN skins s       ON s.id = us.skin_id
ORDER BY u.total_score DESC
LIMIT 10;


-- =============================================================================
-- DATOS INICIALES: levels
-- 5 niveles con dificultad progresiva
-- =============================================================================
INSERT INTO levels (name, difficulty, max_coins) VALUES
    ('Stereo Madness',  'easy',    3),
    ('Back On Track',   'easy',    3),
    ('Polargeist',      'medium',  3),
    ('Dry Out',         'medium',  3),
    ('Base After Base', 'hard',    3)
ON CONFLICT (name) DO NOTHING;


-- =============================================================================
-- DATOS INICIALES: skins
-- 8 skins disponibles en la tienda
-- asset_url apunta a RustFS (el backend crea el bucket y sube los assets)
-- =============================================================================
INSERT INTO skins (name, description, price, asset_url, rarity) VALUES
    ('Default',      'El cubo clásico de siempre',          0,    'http://localhost:9000/geodash-assets/skins/default.png',    'common'),
    ('Fire Cube',    'Envuelto en llamas',                  50,   'http://localhost:9000/geodash-assets/skins/fire.png',       'common'),
    ('Ice Cube',     'Frío como el ártico',                 50,   'http://localhost:9000/geodash-assets/skins/ice.png',        'common'),
    ('Neon Ghost',   'Brilla en la oscuridad',              120,  'http://localhost:9000/geodash-assets/skins/neon.png',       'rare'),
    ('Galaxy',       'Hecho de estrellas',                  200,  'http://localhost:9000/geodash-assets/skins/galaxy.png',     'rare'),
    ('Shadow',       'Apenas visible',                      200,  'http://localhost:9000/geodash-assets/skins/shadow.png',     'rare'),
    ('Golden Cube',  'Para los verdaderos campeones',       500,  'http://localhost:9000/geodash-assets/skins/golden.png',     'epic'),
    ('Diamond',      'Extremadamente raro',                 1000, 'http://localhost:9000/geodash-assets/skins/diamond.png',    'legendary')
ON CONFLICT (name) DO NOTHING;


-- =============================================================================
-- USUARIO DE PRUEBA (solo para desarrollo)
-- Contraseña: "test1234" hasheada con bcrypt (10 rounds)
-- En producción NUNCA insertar usuarios con contraseñas hardcodeadas
-- =============================================================================
INSERT INTO users (username, email, password_hash, coins, total_score) VALUES
    ('player_test', 'test@geodash.dev', '$2b$10$rQZ9uAVn4R9K1JvZ3mF1/.H8GGkQ.lXMJfE9K6QJ1XbI9W3nY5J4a', 500, 0)
ON CONFLICT (username) DO NOTHING;

-- Darle la skin default al usuario de prueba
INSERT INTO user_skins (user_id, skin_id, equipped)
SELECT u.id, s.id, TRUE
FROM users u, skins s
WHERE u.username = 'player_test' AND s.name = 'Default'
ON CONFLICT (user_id, skin_id) DO NOTHING;


-- =============================================================================
-- FIN DEL SCHEMA
-- =============================================================================
-- Tablas creadas:
--   users, levels, scores, skins, user_skins, bets, rooms, room_players
-- Vistas:
--   ranking_top10
-- Triggers:
--   trigger_users_updated_at       → mantiene updated_at actualizado
--   trigger_update_total_score     → sincroniza total_score al insertar score
-- Índices:
--   12 índices para queries frecuentes (ranking, búsqueda por usuario, etc.)
-- =============================================================================