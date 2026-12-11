import { IBGE_LOCALIDADES, normalize } from "./common.ts";
import { defineCategories } from "./types.ts";

// Só categorias que exigem saber algo além do nome exibido na busca (a sigla não aparece).
export default defineCategories([
  {
    id: "code-is-first-two-letters",
    family: "names",
    label: "Sigla = duas primeiras letras",
    description: "A sigla da UF são as duas primeiras letras do nome.",
    labelEn: "Code = first two letters",
    descriptionEn: "The state's postal code is the first two letters of its name.",
    labelEs: "Sigla = dos primeras letras",
    descriptionEs: "La sigla de la UF son las dos primeras letras del nombre.",
    members: ["AC", "AL", "AM", "BA", "CE", "ES", "GO", "MA", "PA", "PE", "PI", "RO", "SE", "TO"],
    source: IBGE_LOCALIDADES,
    difficulty: 2,
    derive: (uf) => normalize(uf.name).slice(0, 2).toUpperCase() === uf.code,
  },
  {
    id: "name-indigenous-origin",
    family: "names",
    label: "Nome de origem indígena",
    description: "O nome da UF vem de uma língua indígena (Tupi ou outra).",
    labelEn: "Name of indigenous origin",
    descriptionEn: "The state's name comes from an indigenous language (Tupi or another).",
    labelEs: "Nombre de origen indígena",
    descriptionEs: "El nombre de la UF proviene de una lengua indígena (Tupí u otra).",
    members: ["AC", "AP", "CE", "MA", "PA", "PB", "PR", "PE", "PI", "RR", "SE", "TO"],
    source: {
      name: "Wikipédia — Etimologia das unidades federativas do Brasil",
      url: "https://pt.wikipedia.org/wiki/Etimologia_das_unidades_federativas_do_Brasil",
    },
    notes:
      "Segue a própria tabela de classificação da página ('topônimos de origem ameríndia'), não só o Tupi: Acre vem do Apurinã ou Mundurucu, Roraima do Pemon/Ianomâmi/Caribe, o resto do Tupi (ou Tupi antigo). Mesmo quando há mais de uma hipótese (ex.: Acre, Amapá, Ceará, Maranhão), todas as hipóteses da página são de origem indígena, então não há ambiguidade de família de origem — só de qual língua/étnia exata.",
    notesEn:
      "Follows the page's own classification table ('Amerindian-origin place names'), not just Tupi: Acre comes from Apurinã or Mundurucu, Roraima from Pemon/Yanomami/Carib, the rest from Tupi (or Old Tupi). Even where there's more than one hypothesis (e.g. Acre, Amapá, Ceará, Maranhão), every hypothesis on the page is of indigenous origin, so there's no ambiguity about the origin family — only about the exact language/ethnic group.",
    notesEs:
      "Sigue la propia tabla de clasificación de la página ('topónimos de origen amerindio'), no solo el Tupí: Acre proviene del Apurinã o Munduruku, Roraima del Pemon/Yanomami/Caribe, el resto del Tupí (o Tupí antiguo). Incluso cuando hay más de una hipótesis (ej.: Acre, Amapá, Ceará, Maranhão), todas las hipótesis de la página son de origen indígena, por lo que no hay ambigüedad en la familia de origen — solo en la lengua/etnia exacta.",
    difficulty: 3,
  },
  {
    id: "demonym-ends-ano",
    family: "names",
    label: "Gentílico termina em -ano",
    description:
      "O gentílico oficial de quem nasce na UF termina em '-ano' (como 'paulistano', de quem nasce na cidade de São Paulo).",
    labelEn: "Demonym ends in -ano",
    descriptionEn:
      "The official Portuguese demonym for people from the state ends in '-ano' (like 'paulistano', for people from the city of São Paulo).",
    labelEs: "Gentilicio termina en -ano",
    descriptionEs:
      "El gentilicio oficial (en portugués) de quien nace en la UF termina en '-ano' (como 'paulistano', de quien nace en la ciudad de São Paulo).",
    members: ["AC", "AL", "BA", "GO", "PB", "PE", "RO", "SE"],
    source: {
      name: "Wikipédia — Lista de gentílicos do Brasil",
      url: "https://pt.wikipedia.org/wiki/Lista_de_gent%C3%ADlicos_do_Brasil",
    },
    notes:
      "Quando a UF tem duas formas oficiais e uma delas termina em '-ano', ela conta. Formas antigas ou só populares não contam.",
    notesEn:
      "When a state has two official forms and one of them ends in '-ano', it counts. Archaic or merely popular forms don't count.",
    notesEs:
      "Cuando la UF tiene dos formas oficiales y una termina en '-ano', cuenta. Las formas antiguas o solo populares no cuentan.",
    difficulty: 2,
  },
  {
    id: "demonym-unrelated-to-name",
    family: "names",
    label: "Gentílico não vem do nome",
    description:
      "A UF tem um gentílico oficial ou muito usado que não deriva do nome dela (como 'soteropolitano', de quem nasce em Salvador).",
    labelEn: "Demonym not from the name",
    descriptionEn:
      "The state has an official or widely used demonym that doesn't come from its name (like 'soteropolitano', for people from Salvador).",
    labelEs: "Gentilicio no viene del nombre",
    descriptionEs:
      "La UF tiene un gentilicio oficial o muy usado que no deriva de su nombre (como 'soteropolitano', de quien nace en Salvador).",
    members: ["DF", "ES", "RJ", "RN", "RS"],
    source: {
      name: "Wikipédia — Lista de gentílicos do Brasil",
      url: "https://pt.wikipedia.org/wiki/Lista_de_gent%C3%ADlicos_do_Brasil",
    },
    notes:
      "Gentílicos que vêm do nome da capital, e não do nome da UF, contam. Apelidos regionais pouco usados como gentílico (como 'barriga-verde' ou 'pé-vermelho') não contam.",
    notesEn:
      "Demonyms that come from the capital's name rather than the state's count. Regional nicknames rarely used as demonyms (such as 'barriga-verde' or 'pé-vermelho') don't count.",
    notesEs:
      "Los gentilicios que vienen del nombre de la capital, y no del de la UF, cuentan. Los apodos regionales poco usados como gentilicio (como 'barriga-verde' o 'pé-vermelho') no cuentan.",
    difficulty: 3,
  },
]);
