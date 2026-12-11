import { defineCategories } from './types.ts'

export default defineCategories([
  {
    id: 'highest-point-over-2000m',
    family: 'geology',
    label: 'Ponto mais alto acima de 2.000 m',
    description: 'O ponto culminante (mais alto) da UF passa de 2.000 metros de altitude.',
    labelEn: 'Highest point above 2,000 m',
    descriptionEn: "The state's highest point is above 2,000 meters in elevation.",
    labelEs: 'Punto más alto sobre 2.000 m',
    descriptionEs: 'El punto culminante (más alto) de la UF supera los 2.000 metros de altitud.',
    members: ['AM', 'BA', 'ES', 'MG', 'RJ', 'RR', 'SP'],
    source: {
      name: 'Wikipédia — Lista de unidades federativas do Brasil por altitude',
      url: 'https://pt.wikipedia.org/wiki/Lista_de_unidades_federativas_do_Brasil_por_altitude',
    },
    notes:
      'Espírito Santo e Minas Gerais compartilham o mesmo ponto culminante (Pico da Bandeira, na divisa dos dois). O próximo mais alto fora da lista é o Paraná (1.877 m), então a margem para o limiar é confortável (~210 m).',
    notesEn:
      "Espírito Santo and Minas Gerais share the same highest point (Pico da Bandeira, right on their border). The next-highest point left out is Paraná (1,877 m), so there's a comfortable margin (~210 m) to the cutoff.",
    notesEs:
      'Espírito Santo y Minas Gerais comparten el mismo punto culminante (Pico da Bandeira, en la frontera entre ambos). El siguiente más alto fuera de la lista es Paraná (1.877 m), por lo que el margen al umbral es cómodo (~210 m).',
    difficulty: 2,
  },
  {
    id: 'highest-point-under-900m',
    family: 'geology',
    label: 'Ponto mais alto abaixo de 900 m',
    description: 'O ponto culminante (mais alto) da UF fica abaixo de 900 metros de altitude.',
    labelEn: 'Highest point below 900 m',
    descriptionEn: "The state's highest point is below 900 meters in elevation.",
    labelEs: 'Punto más alto bajo 900 m',
    descriptionEs: 'El punto culminante (más alto) de la UF está por debajo de los 900 metros de altitud.',
    members: ['AC', 'AP', 'MA', 'PI', 'RN', 'SE'],
    source: {
      name: 'Wikipédia — Lista de unidades federativas do Brasil por altitude',
      url: 'https://pt.wikipedia.org/wiki/Lista_de_unidades_federativas_do_Brasil_por_altitude',
    },
    notes:
      'O mais alto abaixo do limiar está a 868 m e o mais baixo acima dele, a 1.016 m, então a margem é confortável. Valores conferidos em dezembro de 2026.',
    notesEn:
      "The highest point below the cutoff is 868 m and the lowest above it is 1,016 m, so there's a comfortable margin. Values checked in December 2026.",
    notesEs:
      'El más alto por debajo del umbral está a 868 m y el más bajo por encima, a 1.016 m, así que el margen es cómodo. Valores verificados en diciembre de 2026.',
    difficulty: 3,
  },
])
