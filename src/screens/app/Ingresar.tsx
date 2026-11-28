import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, BadgeCheck, Building, HardHat, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Chips, DemoTag, Field, Wordmark, inputClass } from '@/components/ui/primitives'
import { entrar, renombrar, setConMatricula, toast } from '@/state/actions'
import { getState } from '@/state/store'
import { YO } from '@/data/seed'
import { cn } from '@/lib/utils'

type Opcion = 'gasista' | 'propietario' | 'inmobiliaria'

const OPCIONES: { id: Opcion; icon: typeof HardHat; label: string; text: string }[] = [
  { id: 'gasista', icon: HardHat, label: 'Gasista', text: 'Llevo la bitácora de mis trabajos.' },
  { id: 'propietario', icon: Home, label: 'Propietario', text: 'Quiero ver lo que se hizo en mi casa o local.' },
  { id: 'inmobiliaria', icon: Building, label: 'Inmobiliaria', text: 'Administro propiedades y quiero tener los papeles al día.' },
]

const MATRICULA = ['Sin matrícula', '1ª categoría', '2ª categoría', '3ª categoría'] as const

/** Registro de ejemplo: no crea ninguna cuenta. "Entrar como Cuscus" lo salta. */
export function Ingresar() {
  const navigate = useNavigate()
  const [rol, setRol] = useState<Opcion>('gasista')
  const [matricula, setMatricula] = useState<(typeof MATRICULA)[number]>('Sin matrícula')
  const [nombre, setNombre] = useState('')

  const comoCuscus = () => {
    renombrar(YO, 'Cuscus')
    entrar('gasista')
    navigate('/app', { replace: true })
  }
  const registrar = () => {
    if (rol !== 'gasista') {
      toast(rol === 'propietario' ? 'Entrás como Marta Giménez, propietaria de ejemplo' : 'Entrás como Inmobiliaria Puente Andino, de ejemplo')
      navigate(`/propietario?como=${rol}`)
      return
    }
    // Se usan el nombre y la matrícula elegidos. En la demo, cualquier matrícula es la de 3ª de Cuscus para 2027.
    renombrar(YO, nombre.trim() || 'Cuscus')
    const conMatricula = matricula !== 'Sin matrícula'
    if (conMatricula !== getState().conMatricula) setConMatricula(conMatricula)
    if (conMatricula && matricula !== '3ª categoría') toast('En la demo, la matrícula de ejemplo es de 3ª categoría')
    entrar('gasista')
    navigate('/app', { replace: true })
  }

  return (
    <div className="h-full overflow-y-auto px-5 pt-[calc(var(--sat,0px)+20px)] pb-10 no-scrollbar">
      <div className="flex items-center justify-between">
        <Wordmark compact />
        <DemoTag>REGISTRO DE EJEMPLO</DemoTag>
      </div>
      <h1 className="mt-8 font-display text-[30px] text-balance">Cada instalación, con su historia.</h1>
      <p className="mt-2 text-[15px] text-muted">Fotos de antes y después, materiales, planos, quién era el dueño y quién firmó. Para verlo dentro de diez años.</p>

      <Button variant="gas" size="lg" block className="mt-6" onClick={comoCuscus}>
        Entrar como Cuscus <ArrowRight className="size-5" />
      </Button>

      <div className="my-6 flex items-center gap-3 text-[12px] font-bold tracking-[0.12em] text-muted">
        <span className="h-px flex-1 bg-line" /> O CREÁ TU CUENTA <span className="h-px flex-1 bg-line" />
      </div>

      <div className="flex flex-col gap-5">
        <Field label="Soy">
          <div role="radiogroup" aria-label="Soy" className="flex flex-col gap-2">
            {OPCIONES.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={rol === o.id}
                onClick={() => setRol(o.id)}
                className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition-colors', rol === o.id ? 'border-grafito bg-surface ring-1 ring-grafito' : 'border-line bg-surface hover:border-grafito-3')}
              >
                <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', rol === o.id ? 'bg-gas text-grafito' : 'bg-surface-2 text-grafito-3')}>
                  <o.icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[15px] font-bold">{o.label}</span>
                  <span className="block text-[13px] leading-snug text-muted">{o.text}</span>
                </span>
              </button>
            ))}
          </div>
        </Field>

        {rol === 'gasista' && (
          <Field label="Matrícula" hint={matricula !== 'Sin matrícula' ? 'Se verifica con el listado de Ecogas.' : 'Tus trabajos con trámite llevan la firma de un matriculado.'}>
            <Chips label="Matrícula" options={MATRICULA} value={matricula} onChange={setMatricula} />
          </Field>
        )}

        <Field label="Nombre">
          <input className={inputClass} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Como querés que aparezca" />
        </Field>

        <Button block onClick={registrar}>
          Crear cuenta
        </Button>
        <p className="flex items-start gap-2 text-[12.5px] text-muted">
          <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> Es una demo: no se crea ninguna cuenta ni se guarda nada fuera de este navegador.
        </p>
      </div>
    </div>
  )
}
