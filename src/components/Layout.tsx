import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'

const S = {
  nav: {
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  },
  logo: { fontSize: 17, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', textDecoration: 'none' },
  roleBg: { display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 3, gap: 2 },
  roleBtn: (active: boolean): React.CSSProperties => ({
    padding: '5px 18px',
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
    transition: 'all 0.15s',
    background: active ? '#fff' : 'transparent',
    color: active ? '#0f172a' : '#64748b',
    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
  }),
  content: { paddingTop: 56, minHeight: '100vh', background: '#f8fafc' },
  inner: { maxWidth: 1100, margin: '0 auto', padding: '32px 24px' },
}

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const isAdmin = location.pathname.startsWith('/admin')
  const isSeller = !isAdmin

  const switchTo = (role: 'seller' | 'admin') => {
    navigate(role === 'seller' ? '/seller' : '/admin')
  }

  return (
    <>
      <nav style={S.nav}>
        <Link to={isAdmin ? '/admin' : '/seller'} style={S.logo}>GoSwift</Link>
        <div style={S.roleBg}>
          <button style={S.roleBtn(isSeller)} onClick={() => switchTo('seller')}>Seller View</button>
          <button style={S.roleBtn(isAdmin)} onClick={() => switchTo('admin')}>Admin View</button>
        </div>
        <div style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>
          {isAdmin ? '🛠 Hexalog Ops' : '📦 Priya Crafts'}
        </div>
      </nav>
      <div style={S.content}>
        <div style={S.inner}>{children}</div>
      </div>
    </>
  )
}
