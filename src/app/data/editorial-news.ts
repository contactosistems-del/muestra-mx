import type { NewsItem } from '../domain/models';

/**
 * Notas publicadas desde el código (no desde el panel). Aparecen junto con las de Firestore,
 * ordenadas por fecha. Sus ids empiezan con "ed-" y no se editan ni borran desde el panel:
 * para quitarlas o cambiarlas se modifica este archivo.
 * Al agregar o cambiar una nota aquí, actualiza también api/_editorial.json (miniatura al compartir en redes).
 */
export const EDITORIAL_NEWS: NewsItem[] = [
  {
    id: 'ed-gubernaturas-2027-fin-de-ano',
    categoryId: 'ELECCIONES 2027',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Votaci%C3%B3n_Elecciones_federales_de_M%C3%A9xico_de_2018_-_3.jpg/1280px-Votaci%C3%B3n_Elecciones_federales_de_M%C3%A9xico_de_2018_-_3.jpg',
    publishedAt: Date.UTC(2026, 11, 24, 1, 30),
    title: {
      es: "Rumbo a 2027: así cierran el año las 17 gubernaturas en juego; la mayoría de las precampañas arranca el 4 de enero",
      en: "Road to 2027: where the 17 governor races stand at year-end; most pre-campaigns start January 4",
    },
    body: {
      es: `Entre posadas y cenas de fin de año, el calendario electoral no se detiene. En 2027 se renovarán 17 gubernaturas y la jornada será el domingo 6 de junio; las campañas terminan el 2 de junio.

Algunos estados ya están en plena precampaña: Guerrero arrancó el 12 de noviembre; Sonora y Chihuahua, el 2 de diciembre; Nuevo León, el 13 de diciembre, y Colima, el 22 de diciembre. Para la mayoría —entre ellos Aguascalientes, Baja California, Baja California Sur, Campeche, Michoacán, Sinaloa, Tlaxcala y Zacatecas— el arranque será el 4 de enero de 2027. Después siguen Nayarit (7 de enero), Quintana Roo (9 de enero), Querétaro (14 de enero) y San Luis Potosí (24 de enero).

Las alianzas se movieron justo antes de Navidad. El 18 de diciembre Morena, PT y PVEM formalizaron coaliciones en varios estados, y el bloque oficialista busca ir junto en 16 de las 17 entidades. PAN y PRI también avanzaron: presentaron convenio en Baja California, registraron coalición en Guerrero y Sonora y aprobaron una alianza total en Quintana Roo, aunque en estados como Aguascalientes y Querétaro el PAN descartó por ahora ir con el PRI. Movimiento Ciudadano ya registró aspirantes en al menos diez estados, incluido Nuevo León, donde tiene cinco.

En Chihuahua, por ejemplo, la precampaña inició con dos alianzas registradas: PAN-PRI con Marco Bonilla y Morena-PVEM-PT con Cruz Pérez Cuéllar. En Nuevo León compiten por las candidaturas Clara Luz Flores (Morena-PVEM-PT), Adrián de la Garza (PAN-PRI) y los aspirantes de MC.

Lo que viene en enero: más registros, definición de candidaturas y el arranque de campañas a partir de marzo y abril. Las candidaturas mencionadas todavía no son definitivas.

Con información de Publimetro, Uno TV y Raíchali.

Foto: ciudadanos votando en la Ciudad de México. ProtoplasmaKid / Wikimedia Commons`,
      en: `17 governorships will be renewed on June 6, 2027. Guerrero, Sonora, Chihuahua, Nuevo León and Colima are already in pre-campaign; most other states start on January 4, 2027. On December 18, Morena, PT and PVEM formalized coalitions in several states, while PAN and PRI advanced alliances in Baja California, Guerrero, Sonora and Quintana Roo. MC has registered hopefuls in at least ten states. Candidacies are not yet final.

Sources: Publimetro, Uno TV, Raíchali.`,
    },
  },
  {
    id: 'ed-marco-geoestadistico-2026',
    categoryId: 'NACIONAL',
    imageUrl: '/assets/diagnosticos/marco-geoestadistico-2026.jpg',
    publishedAt: Date.UTC(2026, 11, 18, 17, 0),
    title: {
      es: "INEGI publica el Marco Geoestadístico 2026: el mapa base del país, hasta nivel manzana",
      en: "INEGI releases the 2026 Geostatistical Framework: Mexico's base map down to the block level",
    },
    body: {
      es: `El INEGI liberó el Marco Geoestadístico 2026, el sistema de mapas con el que el propio instituto ubica geográficamente la información de sus censos y encuestas. Es la base cartográfica más detallada del país: llega desde el estado hasta la manzana y el frente de manzana.

¿Qué trae? Capas vectoriales, tablas de atributos y catálogos para cada nivel: estados (AGEE), municipios (AGEM), localidades, AGEB urbanas y rurales, manzanas, frentes de manzana, ejes de vialidad, caseríos dispersos, territorio insular y servicios. Se descarga en formato Nacional, por Entidad o Integrado; la versión nacional en shapefile pesa alrededor de 2.7 GB. Su cobertura temporal va del 28 de noviembre de 2025 al 29 de mayo de 2026.

Un detalle importante: el INEGI aclara que estas delimitaciones sirven para referenciar información estadística y no deben tomarse como fuente oficial de la división político-administrativa del país.

¿Para qué le sirve a un municipio, una campaña o una empresa? Para saber exactamente dónde está su población: armar muestras de encuesta por AGEB y manzana, cruzar datos del censo con colonias y secciones, planear recorridos de brigadas o ubicar dónde están las carencias. El reto es que son miles de archivos técnicos que requieren software especializado.

Fuente: INEGI, Marco Geoestadístico 2026 (inegi.org.mx, Sistemas de Consulta, Mapas).

Imagen: muestra.mx`,
      en: `INEGI released its 2026 Geostatistical Framework, the map system it uses to geo-reference census and survey data. It covers states, municipalities, localities, urban and rural AGEBs, blocks and block faces, roads and more. The national shapefile download is about 2.7 GB, with temporal coverage from Nov 28, 2025 to May 29, 2026. INEGI notes it is not an official source for political-administrative boundaries.

For municipalities, campaigns and companies it enables block-level survey samples, census cross-referencing and field planning — but it takes specialized software to use.

Source: INEGI, 2026 Geostatistical Framework.`,
    },
  },
  {
    id: 'ed-rezago-social-2025-inegi',
    categoryId: 'NACIONAL',
    imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/INEGI_Empleado_Oaxaca_Mexico.jpg?width=1280',
    publishedAt: Date.UTC(2026, 11, 14, 16, 0),
    title: {
      es: "Rezago social 2025: 6.8% de los municipios del país está en grado muy alto, según el INEGI",
      en: "Social lag 2025: 6.8% of Mexico's municipalities rank 'very high', INEGI says",
    },
    body: {
      es: `El INEGI publicó por primera vez los resultados de Rezago Social 2025 para estados y municipios, calculados con la Encuesta Intercensal 2025. El dato principal: 6.8% de los municipios del país presenta un grado de rezago social muy alto, mientras que 24.1% se ubica en muy bajo.

Por estado, Chiapas es la entidad con mayor rezago social y Nuevo León la de menor. Guerrero es donde más pesa el problema en lo local: 28.2% de sus municipios está en grado muy alto. En el otro extremo, en la Ciudad de México y Aguascalientes todos sus municipios o alcaldías quedaron en muy bajo.

¿Qué mide el índice? Junta en un solo número carencias de educación, salud, servicios y bienes en la vivienda. A nivel nacional, la carencia más extendida es la falta de derechohabiencia a servicios de salud (27.3% de la población), seguida de la educación básica incompleta en mayores de 15 años (25.1%). En vivienda, 20.8% de los hogares no tiene lavadora y 8.2% no tiene refrigerador.

Para los gobiernos municipales estos datos no son un trámite: el grado de rezago social es uno de los criterios con los que se orientan recursos federales como el Fondo de Aportaciones para la Infraestructura Social (FAIS) y se definen las Zonas de Atención Prioritaria.

Fuente: INEGI, Rezago Social 2025 con base en la Encuesta Intercensal 2025 (comunicado y reporte de resultados en inegi.org.mx).

Foto: Wikimedia Commons`,
      en: `INEGI published, for the first time, Social Lag 2025 results for states and municipalities, based on the 2025 Intercensal Survey. 6.8% of municipalities show a very high degree of social lag, while 24.1% are very low.

Chiapas has the highest social lag among states and Nuevo León the lowest. Guerrero has the largest share of very-high municipalities (28.2%), while every municipality in Mexico City and Aguascalientes ranks very low.

Nationally, the most widespread gap is lack of health-care coverage (27.3%), followed by incomplete basic education among people 15 and older (25.1%). 20.8% of homes lack a washing machine and 8.2% a refrigerator.

Source: INEGI, Social Lag 2025, 2025 Intercensal Survey.

Photo: Wikimedia Commons`,
    },
  },
  {
    id: 'ed-nuevo-leon-precampanas-2027',
    categoryId: 'NUEVO LEÓN',
    imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Palacio_de_Gobierno_de_Nuevo_Le%C3%B3n.jpg?width=1280',
    publishedAt: Date.UTC(2026, 11, 13, 15, 30),
    title: {
      es: "Nuevo León arranca precampañas rumbo a 2027: MC registra a cinco aspirantes y la elección será el 6 de junio",
      en: "Nuevo León kicks off pre-campaigns for 2027: MC registers five hopefuls; election set for June 6",
    },
    body: {
      es: `Este domingo 13 de diciembre comienzan formalmente las precampañas para la gubernatura de Nuevo León. De acuerdo con el calendario del instituto electoral local, este periodo correrá hasta el 21 de enero de 2027; las campañas irán del 4 de abril al 2 de junio y la elección se celebrará el domingo 6 de junio de 2027.

Movimiento Ciudadano, partido del gobernador Samuel García, abrió su proceso interno el pasado 7 de diciembre con el registro de cinco aspirantes, tres hombres y dos mujeres. Entre ellos está Mariana Rodríguez Cantú, titular de Amar a Nuevo León, quien se registró como precandidata y busca convertirse en la primera mujer en gobernar el estado. MC prevé definir a su candidata o candidato el 12 de febrero de 2027, después de las precampañas, la evaluación de perfiles y encuestas.

En la oposición, el alcalde de Monterrey, Adrián de la Garza, se perfila con el respaldo del PRI y el PAN, mientras que en Morena la exalcaldesa de Escobedo, Clara Luz Flores, ha reiterado su interés en competir. Encuestas publicadas este año anticipan una contienda cerrada.

¿Quién te gustaría que fuera el próximo gobernador de Nuevo León? Participa en la encuesta de muestra.mx: muestra.mx/encuesta/nuevo-leon-2027

Con información de Publimetro, Por Esto, Tiempo y SDP Noticias.

Foto: Palacio de Gobierno de Nuevo León / Wikimedia Commons`,
      en: `Pre-campaigns for the Nuevo León governorship formally begin this Sunday, December 13, and run until January 21, 2027. Campaigns will run from April 4 to June 2, and the election will be held on Sunday, June 6, 2027.

Movimiento Ciudadano, Governor Samuel García's party, opened its internal process on December 7 with five registered hopefuls, including Mariana Rodríguez Cantú, who aims to become the state's first female governor. MC plans to pick its candidate on February 12, 2027.

In the opposition, Monterrey mayor Adrián de la Garza is backed by PRI and PAN, while Morena's Clara Luz Flores has reiterated her interest. Polls published this year point to a close race.

Vote in the muestra.mx poll: muestra.mx/encuesta/nuevo-leon-2027

Photo: Nuevo León Government Palace / Wikimedia Commons`,
    },
  },
  {
    id: 'ed-michoacan-torres-pina-2027',
    categoryId: 'MICHOACÁN',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Elecciones_federales_de_M%C3%A9xico_de_2024_13.jpg/1280px-Elecciones_federales_de_M%C3%A9xico_de_2024_13.jpg',
    publishedAt: Date.UTC(2026, 11, 10, 3, 31),
    title: {
      es: "Michoacán: Morena ratifica a Torres Piña y descarta otra encuesta; Morón y el PT, inconformes",
      en: "Michoacán: Morena confirms Torres Piña and rules out a new poll; Morón and PT object",
    },
    body: {
      es: `Morena dio por cerrada la disputa interna en Michoacán. La presidenta nacional del partido, Ariadna Montiel, ratificó este domingo 6 de diciembre en Morelia a Carlos Torres Piña como coordinador estatal, figura que en la práctica perfila la candidatura a la gubernatura de 2027.

Montiel descartó repetir la encuesta interna y aseguró que el tema está "resuelto y agotado". También advirtió que quienes condicionen su permanencia en el partido a obtener una candidatura pueden irse, aunque reconoció que alcanzar acuerdos no ha sido sencillo.

La decisión deja inconforme al senador con licencia Raúl Morón, quien sostiene que en noviembre pactó con la dirigencia nacional una segunda medición. Montiel negó que exista ese acuerdo. El Partido del Trabajo había respaldado la idea de repetir la encuesta, pero la propuesta fue rechazada. Al preguntarle si Morón aún podría competir por la gubernatura, Montiel evitó responder.

La tensión también se notó en la visita a Morelia: integrantes del grupo cercano a Morón, como el diputado local Juan Carlos Barragán, no asistieron porque, dijeron, no fueron invitados; la dirigencia estatal sostiene que sí fueron convocados.

Torres Piña fue designado el 14 de septiembre tras un proceso en el que también participó Morón.

Fuera de Morena, la otra pieza del tablero es la alcaldesa de Uruapan, Grecia Quiroz, quien ha dicho que en diciembre definirá si busca la gubernatura y que no sería candidata de un partido. Además presentó ante la Suprema Corte una acción contra la reforma electoral local que, acusa, limita las candidaturas independientes.

Michoacán es uno de los 17 estados que elegirán gubernatura el 6 de junio de 2027.

Con información de Publimetro, SDP Noticias y Posta.

Foto: ProtoplasmaKid / Wikimedia Commons (CC BY-SA 4.0)`,
      en: `Morena declared its internal dispute in Michoacán closed. National party president Ariadna Montiel ratified Carlos Torres Piña as state coordinator on Sunday, December 6 in Morelia, a role that effectively points to the 2027 governor's race.

Montiel ruled out repeating the internal poll, calling the matter settled, and warned that members who condition their stay on a candidacy are free to leave.

Senator on leave Raúl Morón remains unhappy, saying he agreed a second poll with the national leadership in November; Montiel denied any such deal. The Labor Party (PT) had backed a second poll.

Outside Morena, Uruapan mayor Grecia Quiroz has said she will decide in December whether to run, and not as a party candidate. She also challenged before the Supreme Court a local electoral reform she says limits independent candidacies.

Michoacán is one of 17 states electing a governor on June 6, 2027.

Photo: ProtoplasmaKid / Wikimedia Commons (CC BY-SA 4.0)`,
    },
  },
  {
    id: 'ed-zacatecas-veronica-diaz-2027',
    categoryId: 'ZACATECAS',
    imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Catedral_de_Zacatecas,_Zacatecas.jpg?width=1280',
    publishedAt: Date.UTC(2026, 11, 10, 3, 30),
    title: {
      es: "Zacatecas: la 4T cierra filas con Verónica Díaz; Ulises Mejía va al gobierno federal y MC mide a Máynez",
      en: "Zacatecas: ruling coalition unites behind Verónica Díaz; Ulises Mejía joins federal government and MC weighs Máynez",
    },
    body: {
      es: `Morena busca cerrar filas en Zacatecas alrededor de la senadora con licencia Verónica Díaz Robles, designada en septiembre como coordinadora estatal y, en los hechos, su virtual candidata a la gubernatura de 2027.

La designación no fue tersa. El diputado Ulises Mejía Haro, quien encabezaba varias encuestas públicas, cuestionó el resultado de la medición interna, en la que según versiones periodísticas la diferencia fue de apenas unos puntos, y señaló el vínculo familiar de Díaz con el gobernador David Monreal. Tras la inconformidad, Mejía fue nombrado subsecretario de Agricultura en el gobierno federal, en sustitución de Leonel Cota, un movimiento que se leyó como parte de la operación de unidad de la 4T.

El partido ya había cerrado el paso a Saúl Monreal, hermano del gobernador, con la regla que prohíbe postular a familiares de quienes ocupan el cargo.

En la oposición, Movimiento Ciudadano mide a su dirigente nacional, Jorge Álvarez Máynez, quien aparece en primeros lugares de algunas encuestas en el estado. Máynez ha dicho que no sería ético concentrarse solo en Zacatecas, aunque su partido construye escenarios para la entidad. El Partido del Trabajo, por su parte, ha presionado para revisar con nuevas encuestas las definiciones de Morena en Zacatecas, Michoacán y Nuevo León.

Zacatecas es uno de los 17 estados que renovarán su gubernatura el 6 de junio de 2027.

Con información de Expansión Política, La Política Online y SDP Noticias.

Foto: Catedral de Zacatecas. Vaquita marina / Wikimedia Commons (CC BY-SA 4.0)`,
      en: `Morena is trying to unite behind senator on leave Verónica Díaz Robles in Zacatecas, named state coordinator in September and effectively its candidate for governor in 2027.

The choice was contested: deputy Ulises Mejía Haro, who led several public polls, questioned the internal poll and pointed to Díaz's family ties with governor David Monreal. Mejía was later appointed undersecretary of Agriculture in the federal government, a move read as part of the ruling coalition's unity effort. The party had already barred Saúl Monreal under its anti-nepotism rule.

In the opposition, Movimiento Ciudadano is weighing its national leader Jorge Álvarez Máynez, who ranks high in some polls. The Labor Party (PT) has pushed for new polls in Zacatecas, Michoacán and Nuevo León.

Zacatecas is one of 17 states electing a governor on June 6, 2027.

Photo: Zacatecas Cathedral. Vaquita marina / Wikimedia Commons (CC BY-SA 4.0)`,
    },
  },
  {
    id: 'ed-presupuesto-ine-2027',
    categoryId: 'NACIONAL',
    imageUrl: '/assets/images/noticias/presupuesto-ine-2027.jpg',
    publishedAt: Date.UTC(2026, 10, 5, 20, 0),
    title: {
      es: 'Sheinbaum plantea recortar el presupuesto del INE para 2027; la decisión será de la Cámara de Diputados',
      en: 'Sheinbaum proposes cutting INE’s 2027 budget; the Chamber of Deputies will decide',
    },
    body: {
      es: `La presidenta Claudia Sheinbaum afirmó este jueves en su conferencia matutina que "se pueden hacer ahorros" en el presupuesto del Instituto Nacional Electoral (INE) para 2027, y lo relacionó con señalamientos de corrupción en contrataciones del instituto.

Recordó que el INE propuso alrededor de 47 mil millones de pesos para el próximo año. El gobierno federal no estuvo de acuerdo y lo comunicó a través de la Secretaría de Gobernación. Sheinbaum explicó que el Ejecutivo no puede modificar la propuesta de los organismos autónomos y que corresponde a la Cámara de Diputados fijar el monto final, en un nivel parecido al de 2024, 2025 y 2026.

También pidió a los órganos internos de control y a la Auditoría Superior revisar las contrataciones, transparentar la fabricación de boletas y fortalecer a Talleres Gráficos de México para producir material electoral.

El tema llega en un momento de presión para el instituto. En 2026 el INE recibió más de 4 mil millones de pesos menos de lo que pidió, y a mediados de año la consejera Rita Bell López Vences advirtió que algunas juntas tenían dificultades para cubrir servicios básicos. En 2027 el INE organizará la elección federal y apoyará 32 procesos locales.

Con información de Presidencia de la República y el INE.`,
      en: `President Claudia Sheinbaum said on Thursday at her morning press conference that "savings can be made" in the National Electoral Institute (INE) budget for 2027, linking it to allegations of corruption in the institute’s contracting.

She noted that INE proposed about 47 billion pesos for next year. The federal government disagreed and said so through the Interior Ministry. Sheinbaum explained that the Executive cannot change the proposals of autonomous bodies and that the Chamber of Deputies will set the final amount, at a level similar to 2024, 2025 and 2026.

She also asked internal oversight bodies and the Federal Audit Office to review contracts, called for transparency in ballot printing, and proposed strengthening Talleres Gráficos de México to produce electoral materials.

The debate comes at a time of pressure for the institute. In 2026 INE received over 4 billion pesos less than it requested, and in mid-year councilor Rita Bell López Vences warned that some local offices struggled to cover basic services. In 2027 INE will run the federal election and support 32 local processes.

Based on information from the Office of the President and INE.`,
    },
  },
  {
    id: 'ed-ine-convenio-integridad-2027',
    categoryId: 'NACIONAL',
    imageUrl: '/assets/images/noticias/ine-convenio-integridad-2027.jpg',
    publishedAt: Date.UTC(2026, 10, 5, 19, 30),
    title: {
      es: 'INE firmará convenio con cinco instituciones para revisar a aspirantes rumbo a la elección 2027',
      en: 'INE to sign agreement with five agencies to vet candidates ahead of the 2027 election',
    },
    body: {
      es: `El Instituto Nacional Electoral (INE) firmará este viernes 6 de noviembre un convenio de colaboración para evaluar el perfil de riesgo de quienes aspiren a una candidatura en el Proceso Electoral 2027. El objetivo es evitar que personas vinculadas con el crimen organizado lleguen a las boletas.

Participan la Fiscalía General de la República, la Secretaría de Seguridad y Protección Ciudadana, el Centro Nacional de Inteligencia, la Comisión Nacional Bancaria y de Valores y la Unidad de Inteligencia Financiera.

El mecanismo es voluntario. Los partidos y los aspirantes independientes podrán entregar al INE listas de las personas que pretenden postular, con el consentimiento de cada una. El INE enviará las solicitudes a las instituciones, que aplicarán su propia metodología para determinar si existe un riesgo. El instituto aclaró que no interviene en esa evaluación.

Según el INE, el convenio busca elevar el estándar de integridad de las candidaturas y, al mismo tiempo, proteger los derechos político-electorales de los aspirantes.

La jornada electoral será el domingo 6 de junio de 2027. Se elegirán 500 diputaciones federales y 19,609 cargos locales, entre ellos 17 gubernaturas.

Con información del INE. Imagen de archivo.`,
      en: `The National Electoral Institute (INE) will sign a cooperation agreement on Friday, November 6, to assess the risk profile of people seeking candidacies in the 2027 electoral process. The goal is to keep people linked to organized crime off the ballot.

The participating agencies are the Attorney General’s Office, the Security and Citizen Protection Ministry, the National Intelligence Center, the National Banking and Securities Commission and the Financial Intelligence Unit.

The mechanism is voluntary. Parties and independent hopefuls may submit to INE lists of the people they intend to nominate, with each person’s consent. INE will forward the requests to the agencies, which will apply their own methodology to determine whether there is a risk. The institute said it does not take part in that assessment.

According to INE, the agreement seeks to raise the integrity standard for candidacies while protecting the political rights of hopefuls.

Election day will be Sunday, June 6, 2027, when 500 federal deputies and 19,609 local offices, including 17 governorships, will be elected.

Based on information from INE. File photo.`,
    },
  },
];

export function isEditorialNews(id: string): boolean {
  return id.startsWith('ed-');
}

/** Recuadro de venta al final de una nota: "esto mismo, para tu municipio". */
export interface NewsCta {
  title: { es: string; en: string };
  text: { es: string; en: string };
  points: { es: string[]; en: string[] };
  wa: string;
  button?: { es: string; en: string };
}

export const NEWS_CTA: Record<string, NewsCta> = {
  'ed-gubernaturas-2027-fin-de-ano': {
    title: { es: '¿Vas a competir en 2027?', en: 'Running in 2027?' },
    text: {
      es: 'Arranca enero con datos: sondeos, estudios de opinión y mapas de tu estado o municipio para definir estrategia desde la precampaña.',
      en: 'Start January with data: polls, opinion studies and maps of your state or municipality.',
    },
    points: {
      es: ['Sondeo de posicionamiento en tu estado o municipio', 'Estudio de opinión con muestra por zona y perfil', 'Mapas por sección y diagnóstico social', 'Seguimiento de tendencia durante la campaña'],
      en: ['Positioning poll in your state or municipality', 'Opinion study sampled by area and profile', 'Precinct maps and social diagnosis', 'Trend tracking during the campaign'],
    },
    wa: 'https://wa.me/529982142201?text=' + encodeURIComponent('Hola muestra.mx, quiero información para mi campaña 2027.'),
    button: { es: 'Cotiza para tu campaña', en: 'Get a quote' },
  },
  'ed-marco-geoestadistico-2026': {
    title: { es: 'Te lo convertimos en mapas que sí se usan', en: 'We turn it into maps you can actually use' },
    text: {
      es: 'No necesitas descargar 2.7 GB ni saber de sistemas de información geográfica. Nosotros procesamos el Marco Geoestadístico 2026 para tu municipio, tu distrito o tu zona de interés.',
      en: 'No need to download 2.7 GB or know GIS. We process the 2026 framework for your municipality, district or area.',
    },
    points: {
      es: [
        'Mapa de tu municipio por AGEB, colonia y manzana',
        'Diseño de muestra para encuestas por zona',
        'Cruce con datos del censo y del rezago social',
        'Rutas y zonas para brigadas en campo',
      ],
      en: [
        'Your municipality mapped by AGEB, neighborhood and block',
        'Survey sample design by area',
        'Cross-reference with census and social-lag data',
        'Field routes and zones for teams',
      ],
    },
    wa:
      'https://wa.me/529982142201?text=' +
      encodeURIComponent('Hola muestra.mx, quiero mapas de mi municipio con el Marco Geoestadístico 2026.'),
    button: { es: 'Pide los mapas de tu municipio', en: 'Request your maps' },
  },
  'ed-rezago-social-2025-inegi': {
    title: { es: '¿Cómo sale tu municipio?', en: 'How does your municipality rank?' },
    text: {
      es: 'Los datos son públicos, pero están en cientos de tablas. En muestra.mx te los entregamos listos para decidir: tu estado, tu municipio y tu sección, cruzados con la elección por la que compites.',
      en: 'The data is public but spread over hundreds of tables. We deliver it ready to use: your state, municipality and precinct, matched to your race.',
    },
    points: {
      es: [
        'Diagnóstico de rezago social de tu municipio, por localidad y zona',
        'Mapa por sección electoral con carencias y población',
        'Comparativo con municipios vecinos y con el promedio estatal',
        'Encuesta propia para medir qué le preocupa a tu gente',
      ],
      en: [
        'Social-lag diagnosis for your municipality, by locality and area',
        'Precinct-level map with needs and population',
        'Benchmark against nearby municipalities and the state average',
        'Your own poll to learn what matters to residents',
      ],
    },
    wa:
      'https://wa.me/529982142201?text=' +
      encodeURIComponent('Hola muestra.mx, quiero el diagnóstico de rezago social de mi municipio.'),
  },
};
