import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router'
import { MotionConfig } from 'motion/react'
import { DemoShell } from '@/components/shell/DemoShell'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { DemoBar } from '@/components/shell/DemoBar'
import { AppLayout } from '@/components/app/layout'
import { ScreenRoot } from '@/components/ui/overlay'
import { Portada } from '@/screens/Portada'
import { Ingresar } from '@/screens/app/Ingresar'
import { Inicio } from '@/screens/app/Inicio'
import { Viviendas } from '@/screens/app/Viviendas'
import { Vivienda } from '@/screens/app/Vivienda'
import { NuevaVivienda } from '@/screens/app/NuevaVivienda'
import { Trabajo } from '@/screens/app/Trabajo'
import { NuevoTrabajo } from '@/screens/app/NuevoTrabajo'
import { NuevoPresupuesto, Presupuesto, Presupuestos } from '@/screens/app/Presupuestos'
import { Precios } from '@/screens/app/Precios'
import { Fotos } from '@/screens/app/Fotos'
import { Perfil } from '@/screens/app/Perfil'
import { Calculadora } from '@/screens/app/Calculadora'
import { Avisos } from '@/screens/app/Avisos'

// La PC, la impresión, el propietario y el perfil público se bajan cuando se abren: el celular arranca más liviano.
const Escritorio = lazy(() => import('@/screens/escritorio/Escritorio').then((m) => ({ default: m.Escritorio })))
const PerfilPublico = lazy(() => import('@/screens/PerfilPublico').then((m) => ({ default: m.PerfilPublico })))
const Propietario = lazy(() => import('@/screens/Propietario').then((m) => ({ default: m.Propietario })))
const ImprimirPresupuesto = lazy(() => import('@/screens/Imprimir').then((m) => ({ default: m.ImprimirPresupuesto })))
const ImprimirPedido = lazy(() => import('@/screens/Imprimir').then((m) => ({ default: m.ImprimirPedido })))
const ImprimirVivienda = lazy(() => import('@/screens/Imprimir').then((m) => ({ default: m.ImprimirVivienda })))

const Diferido = ({ children }: { children: ReactNode }) => <Suspense fallback={<div className="h-dvh bg-bg" />}>{children}</Suspense>

/** La PC: barra de la demo + capas montadas en la pantalla. */
function Pc() {
  const desktop = useIsDesktop()
  return (
    <div className="flex h-dvh flex-col">
      {desktop && <DemoBar />}
      <div className="min-h-0 flex-1">
        <ScreenRoot>
          <Diferido>
            <Escritorio />
          </Diferido>
        </ScreenRoot>
      </div>
      {!desktop && <DemoBar floating />}
    </div>
  )
}

const router = createBrowserRouter([
  { path: '/', element: <Portada /> },
  {
    path: '/app',
    element: (
      <DemoShell>
        <Outlet />
      </DemoShell>
    ),
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Inicio /> },
          { path: 'viviendas', element: <Viviendas /> },
          { path: 'presupuestos', element: <Presupuestos /> },
          { path: 'perfil', element: <Perfil /> },
        ],
      },
      { path: 'ingresar', element: <Ingresar /> },
      { path: 'vivienda/nueva', element: <NuevaVivienda /> },
      { path: 'vivienda/:id', element: <Vivienda /> },
      { path: 'trabajo/:id', element: <Trabajo /> },
      { path: 'nuevo', element: <NuevoTrabajo /> },
      { path: 'presupuesto/nuevo', element: <NuevoPresupuesto /> },
      { path: 'presupuesto/:id', element: <Presupuesto /> },
      { path: 'precios', element: <Precios /> },
      { path: 'fotos', element: <Fotos /> },
      { path: 'calculadora', element: <Calculadora /> },
      { path: 'avisos', element: <Avisos /> },
    ],
  },
  { path: '/escritorio', element: <Pc /> },
  { path: '/perfil/:slug', element: <Diferido><PerfilPublico /></Diferido> },
  { path: '/propietario', element: <Diferido><Propietario /></Diferido> },
  { path: '/imprimir/presupuesto/:id', element: <Diferido><ImprimirPresupuesto /></Diferido> },
  { path: '/imprimir/pedido/:id', element: <Diferido><ImprimirPedido /></Diferido> },
  { path: '/imprimir/vivienda/:id', element: <Diferido><ImprimirVivienda /></Diferido> },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  )
}
