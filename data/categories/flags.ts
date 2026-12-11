import { defineCategories } from './types.ts'

// Gabaritos conferidos contra as próprias bandeiras exibidas no jogo
// (public/flags/*.svg, vindas do Wikimedia Commons — ver data/flags.json).
// As notas evitam citar UFs: o atlas mostra as notas durante a partida.
const FLAGS = {
  name: 'Wikimedia Commons — Bandeiras das unidades federativas do Brasil',
  url: 'https://commons.wikimedia.org/wiki/Category:Flags_of_states_of_Brazil',
}

export default defineCategories([
  {
    id: 'flag-star',
    family: 'flags',
    label: 'Bandeira com estrela',
    description: 'A bandeira da UF tem pelo menos uma estrela fora de um brasão.',
    labelEn: 'Flag with a star',
    descriptionEn: "The state's flag has at least one star outside a coat of arms.",
    labelEs: 'Bandera con estrella',
    descriptionEs: 'La bandera de la UF tiene al menos una estrella fuera de un escudo.',
    members: ['AC', 'AM', 'GO', 'MA', 'MT', 'MS', 'PA', 'PE', 'PI', 'PR', 'RO', 'RR', 'SE', 'SP'],
    source: FLAGS,
    notes:
      'Estrelas que fazem parte de um brasão não contam. Estrelas dentro de outros emblemas (como uma esfera celeste) contam. Sóis não contam como estrela.',
    notesEn:
      "Stars that are part of a coat of arms don't count. Stars inside other emblems (such as a celestial sphere) do count. Suns don't count as stars.",
    notesEs:
      'Las estrellas que forman parte de un escudo no cuentan. Las estrellas dentro de otros emblemas (como una esfera celeste) sí cuentan. Los soles no cuentan como estrella.',
    difficulty: 2,
  },
  {
    id: 'flag-coat-of-arms',
    family: 'flags',
    label: 'Brasão na bandeira',
    description: 'O brasão de armas oficial da UF aparece na bandeira.',
    labelEn: 'Coat of arms on the flag',
    descriptionEn: "The state's official coat of arms appears on its flag.",
    labelEs: 'Escudo en la bandera',
    descriptionEs: 'El escudo de armas oficial de la UF aparece en la bandera.',
    members: ['AL', 'CE', 'RJ', 'RN', 'RS', 'SC'],
    source: FLAGS,
    notes: 'Outros emblemas que não são o brasão da UF (esfera celeste, sol, mapa) não contam.',
    notesEn: "Other emblems that aren't the state's coat of arms (celestial sphere, sun, map) don't count.",
    notesEs: 'Otros emblemas que no son el escudo de la UF (esfera celeste, sol, mapa) no cuentan.',
    difficulty: 2,
  },
  {
    id: 'flag-diagonal',
    family: 'flags',
    label: 'Bandeira com diagonal',
    description:
      'A bandeira tem uma faixa diagonal ou é dividida por uma linha diagonal que a atravessa de um lado a outro.',
    labelEn: 'Flag with a diagonal',
    descriptionEn: 'The flag has a diagonal band, or is split by a diagonal line running from one side to the other.',
    labelEs: 'Bandera con diagonal',
    descriptionEs:
      'La bandera tiene una franja diagonal o está dividida por una línea diagonal que la atraviesa de lado a lado.',
    members: ['AC', 'MS', 'PA', 'PR', 'RR', 'RS', 'TO'],
    source: FLAGS,
    notes: 'Formas em V, triângulos e faixas que não cruzam a bandeira inteira não contam.',
    notesEn: "V shapes, triangles and bands that don't cross the whole flag don't count.",
    notesEs: 'Las formas en V, los triángulos y las franjas que no cruzan toda la bandera no cuentan.',
    difficulty: 2,
  },
  {
    id: 'flag-text',
    family: 'flags',
    label: 'Texto escrito na bandeira',
    description: 'A bandeira tem palavras ou uma data escritas, fora de um brasão.',
    labelEn: 'Writing on the flag',
    descriptionEn: 'The flag has words or a date written on it, outside a coat of arms.',
    labelEs: 'Texto escrito en la bandera',
    descriptionEs: 'La bandera tiene palabras o una fecha escritas, fuera de un escudo.',
    members: ['ES', 'MG', 'PB', 'PI', 'PR'],
    source: FLAGS,
    notes: 'Inscrições nas fitas e faixas de um brasão não contam.',
    notesEn: "Inscriptions on the ribbons and scrolls of a coat of arms don't count.",
    notesEs: 'Las inscripciones en las cintas de un escudo no cuentan.',
    difficulty: 2,
  },
])
