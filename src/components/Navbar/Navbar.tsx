import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { logout } from '../../features/auth/authSlice'
import {
  FilmIcon, HomeIcon, GridIcon, UserIcon,
  LogInIcon, LogOutIcon, MenuIcon, CloseIcon,
} from '../Icons/Icons'
import styles from './Navbar.module.css'

const Navbar = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated)
  const user = useAppSelector((s) => s.auth.user)
  const [menuOpen, setMenuOpen] = useState(false)

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/' && location.pathname.startsWith(path))

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
    setMenuOpen(false)
  }

  const close = () => setMenuOpen(false)

  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.logo} onClick={close}>
        <FilmIcon size={22} />
        <span>CineFind</span>
      </Link>

      <div className={`${styles.links} ${menuOpen ? styles.open : ''}`}>
        <Link to="/" className={`${styles.link} ${isActive('/') && location.pathname === '/' ? styles.active : ''}`} onClick={close}>
          <HomeIcon size={17} />
          <span>Главная</span>
        </Link>
        <Link to="/movies" className={`${styles.link} ${isActive('/movies') ? styles.active : ''}`} onClick={close}>
          <GridIcon size={17} />
          <span>Каталог</span>
        </Link>

        {isAuthenticated ? (
          <>
            <Link to="/profile" className={`${styles.link} ${isActive('/profile') ? styles.active : ''}`} onClick={close}>
              <UserIcon size={17} />
              <span>{user?.username ?? 'Профиль'}</span>
            </Link>
            <button className={styles.logoutBtn} onClick={handleLogout}>
              <LogOutIcon size={17} />
              <span>Выйти</span>
            </button>
          </>
        ) : (
          <Link to="/login" className={`${styles.link} ${isActive('/login') ? styles.active : ''}`} onClick={close}>
            <LogInIcon size={17} />
            <span>Войти</span>
          </Link>
        )}
      </div>

      <button
        className={styles.hamburger}
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="Меню"
      >
        {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
      </button>
    </nav>
  )
}

export default Navbar
