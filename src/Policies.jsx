/* Políticas de la tienda: cuatro tarjetas y el texto completo de cada una (#/politicas/<id>).
   Los plazos y condiciones son los que entregó el dueño; el retracto y los derechos sobre los
   datos vienen de la ley colombiana (1480 de 2011 y 1581 de 2012). */
const LEGAL = { name: 'VoltStoreCO', id: '1091656362' }

const ICON = {
  garantia: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4" />,
  cambios: <path d="M5 8h13l-3-3M19 16H6l3 3" />,
  envios: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>,
  datos: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
}
const Icon = ({ id }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[id]}</svg>
)

const SECTIONS = [
  {
    id: 'garantia',
    title: 'Garantía',
    short: ['Celulares nuevos: 1 año', 'Usados: 6 meses · Accesorios: 3 meses', 'Reparaciones: según el repuesto'],
    blocks: () => [
      ['Cuánto dura', ['Celulares nuevos: 1 año.', 'Celulares usados: 6 meses.', 'Accesorios: 3 meses.', 'Reparaciones: depende del repuesto que se use. Te informamos el tiempo antes de reparar.']],
      ['No cubre daños causados por', ['Caídas o golpes.', 'Humedad.', 'Falta de registro del IMEI.', 'Uso de cargadores genéricos.', 'Mal uso de la batería.']],
      ['Pantallas', ['La garantía no cubre líneas verdes ni manchas en la pantalla.']],
      ['Cómo usarla', ['Trae el producto a la tienda o escríbenos por WhatsApp.']],
    ],
  },
  {
    id: 'cambios',
    title: 'Cambios',
    short: ['Tienes 10 días para cambiar', 'Trae el producto completo, tal como se entregó', 'Compras a distancia: retracto de 5 días hábiles'],
    blocks: () => [
      ['Cambios', ['Puedes cambiar un producto durante los primeros 10 días.', 'Debe venir completo y tal como se entregó.']],
      ['Devoluciones', ['No hacemos devoluciones de dinero en compras hechas en la tienda de contado, salvo lo que ordene la ley (por ejemplo, la garantía).']],
      ['Derecho de retracto', [
        'Si compraste a distancia (por ejemplo, con envío) o con financiación, puedes retractarte dentro de los 5 días hábiles siguientes a la entrega (artículo 47 de la Ley 1480 de 2011).',
        'Debes devolver el producto en las mismas condiciones en que lo recibiste; el costo del transporte de devolución corre por tu cuenta.',
        'Te devolvemos todo el dinero que pagaste en máximo 30 días calendario.',
      ]],
    ],
  },
  {
    id: 'envios',
    title: 'Envíos y pagos',
    short: ['A toda Colombia, de 3 a 5 días hábiles', 'Costo normal: $20.000 a $30.000', 'Efectivo, transferencia o Nequi · Sin contra entrega'],
    blocks: () => [
      ['Envíos', ['Enviamos a toda Colombia.', 'El envío normalmente cuesta entre $20.000 y $30.000.', 'Demora de 3 a 5 días hábiles.', 'No aceptamos pago contra entrega.']],
      ['Formas de pago', ['Efectivo.', 'Transferencia.', 'Nequi.']],
      ['iPhone a crédito', [
        'La aprobación depende de tu vida crediticia.',
        'La cuota inicial es del 20 % o del 30 %.',
        'También aplica para personas reportadas.',
        'Además de la inicial, te pedimos datos como cédula, estrato y correo.',
      ]],
    ],
  },
  {
    id: 'datos',
    title: 'Tus datos',
    short: ['Los usamos para venderte y atenderte', 'Puedes pedir que los corrijamos o borremos', 'Escríbenos al correo de la tienda'],
    blocks: (g) => [
      ['Responsable', [`${LEGAL.name}, identificación ${LEGAL.id}.`, `${g.address}.`, `Correo: ${g.email}. WhatsApp: ${g.whatsappDisplay}.`]],
      ['Qué datos recibimos', [
        'Los que nos das al escribirnos o comprar: nombre, número de contacto y dirección de envío.',
        'Si pides un crédito: cédula, estrato, correo y la información necesaria para estudiarlo.',
      ]],
      ['Para qué los usamos', ['Atender tus preguntas y pedidos, enviar productos, responder por garantías y estudiar tu solicitud de crédito.', 'Al darnos tus datos para esto, autorizas su uso.']],
      ['Tus derechos', [
        'Conocer, actualizar y corregir tus datos, pedir que los borremos y retirar tu autorización (Ley 1581 de 2012).',
        `Escríbenos a ${g.email}. Respondemos las consultas en máximo 10 días hábiles y los reclamos en máximo 15.`,
        'Si no quedas conforme, puedes acudir a la Superintendencia de Industria y Comercio.',
      ]],
      ['En esta página', ['El carrito se guarda solo en tu navegador.', 'El mapa es de Google y puede usar sus propias cookies.']],
      ['Vigencia', ['Esta política rige desde diciembre de 2026.']],
    ],
  },
]

const Bolt = () => (
  <svg className="pol-bolt" viewBox="0 0 24 24" preserveAspectRatio="none" aria-hidden="true"><path d="M15 0 3 14h7l-2 10L21 9h-8l2-9Z" /></svg>
)

export default function Policies({ section, general }) {
  const open = SECTIONS.find((s) => s.id === section)
  return (
    <section className="pol">
      <div className="wrap">
        {open ? (
          <>
            <nav className="pol-tabs" aria-label="Políticas">
              <a href="#/politicas">← Todas</a>
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#/politicas/${s.id}`} className={s.id === open.id ? 'on' : ''} aria-current={s.id === open.id ? 'page' : undefined}>{s.title}</a>
              ))}
            </nav>
            <article className="pol-doc">
              <h1>{open.title}</h1>
              {open.blocks(general).map(([title, items]) => (
                <div key={title}>
                  <h2>{title}</h2>
                  <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              ))}
            </article>
          </>
        ) : (
          <>
            <h1>Compra con confianza</h1>
            <p className="pol-sub">Garantías, cambios, envíos y tus datos, en palabras claras.</p>
            <div className="pol-grid">
              {SECTIONS.map((s) => (
                <a key={s.id} className="pol-card" href={`#/politicas/${s.id}`}>
                  <Bolt />
                  <h2><Icon id={s.id} />{s.title}</h2>
                  <ul>{s.short.map((t) => <li key={t}>{t}</li>)}</ul>
                  <b>Leer completo →</b>
                </a>
              ))}
            </div>
          </>
        )}
        <p className="pol-legal">{LEGAL.name} · {LEGAL.id} · {general.address}{general.hours && ` · ${general.hours}`}</p>
      </div>
    </section>
  )
}
