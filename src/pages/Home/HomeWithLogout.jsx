import { useAuth } from '../../contexts/AuthContext';
import AMStarHome from './AMStarHome';

const HomeWithLogout = () => {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return <AMStarHome />;
};

export default HomeWithLogout;