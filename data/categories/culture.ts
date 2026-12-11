import { defineCategories } from "./types.ts";

const UNESCO = {
  name: "Wikipédia — Lista do Patrimônio Mundial no Brasil",
  url: "https://pt.wikipedia.org/wiki/Lista_do_Patrim%C3%B4nio_Mundial_no_Brasil",
};

export default defineCategories([
  {
    id: "unesco-cultural",
    family: "culture",
    label: "Patrimônio Cultural da UNESCO",
    description:
      "A UF tem um bem cultural ou misto inscrito na lista do Patrimônio Mundial da UNESCO.",
    labelEn: "UNESCO Cultural Heritage site",
    descriptionEn:
      "The state has a cultural or mixed site inscribed on the UNESCO World Heritage list.",
    labelEs: "Patrimonio Cultural UNESCO",
    descriptionEs:
      "La UF tiene un bien cultural o mixto inscrito en la lista del Patrimonio Mundial de la UNESCO.",
    members: ["AM", "BA", "DF", "GO", "MA", "MG", "PA", "PE", "PI", "RJ", "RS", "SE"],
    source: UNESCO,
    notes: "",
    difficulty: 2,
  },
  {
    id: "unesco-natural",
    family: "culture",
    label: "Patrimônio Natural da UNESCO",
    description:
      "A UF tem um bem natural ou misto inscrito na lista do Patrimônio Mundial da UNESCO.",
    labelEn: "UNESCO Natural Heritage site",
    descriptionEn:
      "The state has a natural or mixed site inscribed on the UNESCO World Heritage list.",
    labelEs: "Patrimonio Natural UNESCO",
    descriptionEs:
      "La UF tiene un bien natural o mixto inscrito en la lista del Patrimonio Mundial de la UNESCO.",
    members: ["AM", "BA", "ES", "GO", "MA", "MG", "MS", "MT", "PE", "PR", "RJ", "RN", "SP"],
    source: UNESCO,
    notes: "",
    difficulty: 3,
  },
  {
    id: "no-unesco-site",
    family: "culture",
    label: "Sem Patrimônio Mundial",
    description: "A UF não tem nenhum bem inscrito na lista do Patrimônio Mundial da UNESCO.",
    labelEn: "No World Heritage site",
    descriptionEn: "The state has no site inscribed on the UNESCO World Heritage list.",
    labelEs: "Sin Patrimonio Mundial",
    descriptionEs: "La UF no tiene ningún bien inscrito en la lista del Patrimonio Mundial de la UNESCO.",
    members: ["AC", "AL", "AP", "CE", "PB", "RO", "RR", "SC", "TO"],
    source: UNESCO,
    difficulty: 3,
  },
  {
    id: "unesco-intangible",
    family: "culture",
    label: "Patrimônio Imaterial da UNESCO",
    description:
      "Uma manifestação cultural ligada especificamente à UF está na lista do Patrimônio Cultural Imaterial da Humanidade da UNESCO.",
    labelEn: "UNESCO Intangible Heritage",
    descriptionEn:
      "A cultural practice tied specifically to the state is on UNESCO's Intangible Cultural Heritage of Humanity lists.",
    labelEs: "Patrimonio Inmaterial UNESCO",
    descriptionEs:
      "Una manifestación cultural ligada específicamente a la UF está en la lista del Patrimonio Cultural Inmaterial de la Humanidad de la UNESCO.",
    members: ["AP", "BA", "MA", "MG", "MT", "PA", "PE"],
    source: {
      name: "UNESCO — Brasil: elementos nas listas do Patrimônio Cultural Imaterial",
      url: "https://ich.unesco.org/en/state/brazil-BR?info=elements-on-the-lists",
    },
    notes:
      "Bens de alcance nacional ou espalhados por várias UFs (como a roda de capoeira e o Museu Vivo do Fandango) não contam. Lista conferida em dezembro de 2026, incluindo as inscrições de 2026.",
    notesEn:
      "Nationwide items or ones spread across several states (such as the capoeira circle and the Fandango's Living Museum) don't count. List checked in December 2026, including the 2026 inscriptions.",
    notesEs:
      "Los bienes de alcance nacional o repartidos entre varias UF (como la rueda de capoeira y el Museo Vivo del Fandango) no cuentan. Lista verificada en diciembre de 2026, incluidas las inscripciones de 2026.",
    difficulty: 3,
  },
]);
