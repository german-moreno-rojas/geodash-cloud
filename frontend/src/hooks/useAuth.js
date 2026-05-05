export const useAuth = () => {
  const token = localStorage.getItem('token');
  return { isAuth: !!token };
};