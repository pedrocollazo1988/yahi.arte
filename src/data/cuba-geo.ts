// Geografía administrativa de Cuba. Fuente: Wikipedia/ISO 3166-2:CU/Statoids, reconciliado con ONEI.
// 15 provincias + Isla de la Juventud (CU-99); 168 municipios. No se inventan códigos municipales.

export type CubaMunicipality = { name: string; slug: string };
export type CubaProvince = { code: string; name: string; slug: string; municipalities: CubaMunicipality[] };

export const cubaProvinces: CubaProvince[] = [
  {
    "code": "CU-01",
    "name": "Pinar del Río",
    "slug": "pinar-del-rio",
    "municipalities": [
      {
        "name": "Consolación del Sur",
        "slug": "consolacion-del-sur"
      },
      {
        "name": "Guane",
        "slug": "guane"
      },
      {
        "name": "La Palma",
        "slug": "la-palma"
      },
      {
        "name": "Los Palacios",
        "slug": "los-palacios"
      },
      {
        "name": "Mantua",
        "slug": "mantua"
      },
      {
        "name": "Minas de Matahambre",
        "slug": "minas-de-matahambre"
      },
      {
        "name": "Pinar del Río",
        "slug": "pinar-del-rio"
      },
      {
        "name": "San Juan y Martínez",
        "slug": "san-juan-y-martinez"
      },
      {
        "name": "San Luis",
        "slug": "san-luis"
      },
      {
        "name": "Sandino",
        "slug": "sandino"
      },
      {
        "name": "Viñales",
        "slug": "vinales"
      }
    ]
  },
  {
    "code": "CU-15",
    "name": "Artemisa",
    "slug": "artemisa",
    "municipalities": [
      {
        "name": "Alquízar",
        "slug": "alquizar"
      },
      {
        "name": "Artemisa",
        "slug": "artemisa"
      },
      {
        "name": "Bahía Honda",
        "slug": "bahia-honda"
      },
      {
        "name": "Bauta",
        "slug": "bauta"
      },
      {
        "name": "Caimito",
        "slug": "caimito"
      },
      {
        "name": "Candelaria",
        "slug": "candelaria"
      },
      {
        "name": "Guanajay",
        "slug": "guanajay"
      },
      {
        "name": "Güira de Melena",
        "slug": "guira-de-melena"
      },
      {
        "name": "Mariel",
        "slug": "mariel"
      },
      {
        "name": "San Antonio de los Baños",
        "slug": "san-antonio-de-los-banos"
      },
      {
        "name": "San Cristóbal",
        "slug": "san-cristobal"
      }
    ]
  },
  {
    "code": "CU-03",
    "name": "La Habana",
    "slug": "la-habana",
    "municipalities": [
      {
        "name": "Arroyo Naranjo",
        "slug": "arroyo-naranjo"
      },
      {
        "name": "Boyeros",
        "slug": "boyeros"
      },
      {
        "name": "Centro Habana",
        "slug": "centro-habana"
      },
      {
        "name": "Cerro",
        "slug": "cerro"
      },
      {
        "name": "Cotorro",
        "slug": "cotorro"
      },
      {
        "name": "Diez de Octubre",
        "slug": "diez-de-octubre"
      },
      {
        "name": "Guanabacoa",
        "slug": "guanabacoa"
      },
      {
        "name": "La Habana del Este",
        "slug": "la-habana-del-este"
      },
      {
        "name": "La Habana Vieja",
        "slug": "la-habana-vieja"
      },
      {
        "name": "La Lisa",
        "slug": "la-lisa"
      },
      {
        "name": "Marianao",
        "slug": "marianao"
      },
      {
        "name": "Playa",
        "slug": "playa"
      },
      {
        "name": "Plaza de la Revolución",
        "slug": "plaza-de-la-revolucion"
      },
      {
        "name": "Regla",
        "slug": "regla"
      },
      {
        "name": "San Miguel del Padrón",
        "slug": "san-miguel-del-padron"
      }
    ]
  },
  {
    "code": "CU-16",
    "name": "Mayabeque",
    "slug": "mayabeque",
    "municipalities": [
      {
        "name": "Batabanó",
        "slug": "batabano"
      },
      {
        "name": "Bejucal",
        "slug": "bejucal"
      },
      {
        "name": "Güines",
        "slug": "guines"
      },
      {
        "name": "Jaruco",
        "slug": "jaruco"
      },
      {
        "name": "Madruga",
        "slug": "madruga"
      },
      {
        "name": "Melena del Sur",
        "slug": "melena-del-sur"
      },
      {
        "name": "Nueva Paz",
        "slug": "nueva-paz"
      },
      {
        "name": "Quivicán",
        "slug": "quivican"
      },
      {
        "name": "San José de las Lajas",
        "slug": "san-jose-de-las-lajas"
      },
      {
        "name": "San Nicolás",
        "slug": "san-nicolas"
      },
      {
        "name": "Santa Cruz del Norte",
        "slug": "santa-cruz-del-norte"
      }
    ]
  },
  {
    "code": "CU-04",
    "name": "Matanzas",
    "slug": "matanzas",
    "municipalities": [
      {
        "name": "Calimete",
        "slug": "calimete"
      },
      {
        "name": "Cárdenas",
        "slug": "cardenas"
      },
      {
        "name": "Ciénaga de Zapata",
        "slug": "cienaga-de-zapata"
      },
      {
        "name": "Colón",
        "slug": "colon"
      },
      {
        "name": "Jagüey Grande",
        "slug": "jaguey-grande"
      },
      {
        "name": "Jovellanos",
        "slug": "jovellanos"
      },
      {
        "name": "Limonar",
        "slug": "limonar"
      },
      {
        "name": "Los Arabos",
        "slug": "los-arabos"
      },
      {
        "name": "Martí",
        "slug": "marti"
      },
      {
        "name": "Matanzas",
        "slug": "matanzas"
      },
      {
        "name": "Pedro Betancourt",
        "slug": "pedro-betancourt"
      },
      {
        "name": "Perico",
        "slug": "perico"
      },
      {
        "name": "Unión de Reyes",
        "slug": "union-de-reyes"
      }
    ]
  },
  {
    "code": "CU-06",
    "name": "Cienfuegos",
    "slug": "cienfuegos",
    "municipalities": [
      {
        "name": "Abreus",
        "slug": "abreus"
      },
      {
        "name": "Aguada de Pasajeros",
        "slug": "aguada-de-pasajeros"
      },
      {
        "name": "Cienfuegos",
        "slug": "cienfuegos"
      },
      {
        "name": "Cruces",
        "slug": "cruces"
      },
      {
        "name": "Cumanayagua",
        "slug": "cumanayagua"
      },
      {
        "name": "Lajas",
        "slug": "lajas"
      },
      {
        "name": "Palmira",
        "slug": "palmira"
      },
      {
        "name": "Rodas",
        "slug": "rodas"
      }
    ]
  },
  {
    "code": "CU-05",
    "name": "Villa Clara",
    "slug": "villa-clara",
    "municipalities": [
      {
        "name": "Caibarién",
        "slug": "caibarien"
      },
      {
        "name": "Camajuaní",
        "slug": "camajuani"
      },
      {
        "name": "Cifuentes",
        "slug": "cifuentes"
      },
      {
        "name": "Corralillo",
        "slug": "corralillo"
      },
      {
        "name": "Encrucijada",
        "slug": "encrucijada"
      },
      {
        "name": "Manicaragua",
        "slug": "manicaragua"
      },
      {
        "name": "Placetas",
        "slug": "placetas"
      },
      {
        "name": "Quemado de Güines",
        "slug": "quemado-de-guines"
      },
      {
        "name": "Ranchuelo",
        "slug": "ranchuelo"
      },
      {
        "name": "Remedios",
        "slug": "remedios"
      },
      {
        "name": "Sagua la Grande",
        "slug": "sagua-la-grande"
      },
      {
        "name": "Santa Clara",
        "slug": "santa-clara"
      },
      {
        "name": "Santo Domingo",
        "slug": "santo-domingo"
      }
    ]
  },
  {
    "code": "CU-07",
    "name": "Sancti Spíritus",
    "slug": "sancti-spiritus",
    "municipalities": [
      {
        "name": "Cabaiguán",
        "slug": "cabaiguan"
      },
      {
        "name": "Fomento",
        "slug": "fomento"
      },
      {
        "name": "Jatibonico",
        "slug": "jatibonico"
      },
      {
        "name": "La Sierpe",
        "slug": "la-sierpe"
      },
      {
        "name": "Sancti Spíritus",
        "slug": "sancti-spiritus"
      },
      {
        "name": "Taguasco",
        "slug": "taguasco"
      },
      {
        "name": "Trinidad",
        "slug": "trinidad"
      },
      {
        "name": "Yaguajay",
        "slug": "yaguajay"
      }
    ]
  },
  {
    "code": "CU-08",
    "name": "Ciego de Ávila",
    "slug": "ciego-de-avila",
    "municipalities": [
      {
        "name": "Baraguá",
        "slug": "baragua"
      },
      {
        "name": "Bolivia",
        "slug": "bolivia"
      },
      {
        "name": "Chambas",
        "slug": "chambas"
      },
      {
        "name": "Ciego de Ávila",
        "slug": "ciego-de-avila"
      },
      {
        "name": "Ciro Redondo",
        "slug": "ciro-redondo"
      },
      {
        "name": "Florencia",
        "slug": "florencia"
      },
      {
        "name": "Majagua",
        "slug": "majagua"
      },
      {
        "name": "Morón",
        "slug": "moron"
      },
      {
        "name": "Primero de Enero",
        "slug": "primero-de-enero"
      },
      {
        "name": "Venezuela",
        "slug": "venezuela"
      }
    ]
  },
  {
    "code": "CU-09",
    "name": "Camagüey",
    "slug": "camaguey",
    "municipalities": [
      {
        "name": "Camagüey",
        "slug": "camaguey"
      },
      {
        "name": "Carlos Manuel de Céspedes",
        "slug": "carlos-manuel-de-cespedes"
      },
      {
        "name": "Esmeralda",
        "slug": "esmeralda"
      },
      {
        "name": "Florida",
        "slug": "florida"
      },
      {
        "name": "Guáimaro",
        "slug": "guaimaro"
      },
      {
        "name": "Jimaguayú",
        "slug": "jimaguayu"
      },
      {
        "name": "Minas",
        "slug": "minas"
      },
      {
        "name": "Najasa",
        "slug": "najasa"
      },
      {
        "name": "Nuevitas",
        "slug": "nuevitas"
      },
      {
        "name": "Santa Cruz del Sur",
        "slug": "santa-cruz-del-sur"
      },
      {
        "name": "Sibanicú",
        "slug": "sibanicu"
      },
      {
        "name": "Sierra de Cubitas",
        "slug": "sierra-de-cubitas"
      },
      {
        "name": "Vertientes",
        "slug": "vertientes"
      }
    ]
  },
  {
    "code": "CU-10",
    "name": "Las Tunas",
    "slug": "las-tunas",
    "municipalities": [
      {
        "name": "Amancio",
        "slug": "amancio"
      },
      {
        "name": "Colombia",
        "slug": "colombia"
      },
      {
        "name": "Jesús Menéndez",
        "slug": "jesus-menendez"
      },
      {
        "name": "Jobabo",
        "slug": "jobabo"
      },
      {
        "name": "Las Tunas",
        "slug": "las-tunas"
      },
      {
        "name": "Majibacoa",
        "slug": "majibacoa"
      },
      {
        "name": "Manatí",
        "slug": "manati"
      },
      {
        "name": "Puerto Padre",
        "slug": "puerto-padre"
      }
    ]
  },
  {
    "code": "CU-11",
    "name": "Holguín",
    "slug": "holguin",
    "municipalities": [
      {
        "name": "Antilla",
        "slug": "antilla"
      },
      {
        "name": "Báguanos",
        "slug": "baguanos"
      },
      {
        "name": "Banes",
        "slug": "banes"
      },
      {
        "name": "Cacocum",
        "slug": "cacocum"
      },
      {
        "name": "Calixto García",
        "slug": "calixto-garcia"
      },
      {
        "name": "Cueto",
        "slug": "cueto"
      },
      {
        "name": "Frank País",
        "slug": "frank-pais"
      },
      {
        "name": "Gibara",
        "slug": "gibara"
      },
      {
        "name": "Holguín",
        "slug": "holguin"
      },
      {
        "name": "Mayarí",
        "slug": "mayari"
      },
      {
        "name": "Moa",
        "slug": "moa"
      },
      {
        "name": "Rafael Freyre",
        "slug": "rafael-freyre"
      },
      {
        "name": "Sagua de Tánamo",
        "slug": "sagua-de-tanamo"
      },
      {
        "name": "Urbano Noris",
        "slug": "urbano-noris"
      }
    ]
  },
  {
    "code": "CU-12",
    "name": "Granma",
    "slug": "granma",
    "municipalities": [
      {
        "name": "Bartolomé Masó",
        "slug": "bartolome-maso"
      },
      {
        "name": "Bayamo",
        "slug": "bayamo"
      },
      {
        "name": "Buey Arriba",
        "slug": "buey-arriba"
      },
      {
        "name": "Campechuela",
        "slug": "campechuela"
      },
      {
        "name": "Cauto Cristo",
        "slug": "cauto-cristo"
      },
      {
        "name": "Guisa",
        "slug": "guisa"
      },
      {
        "name": "Jiguaní",
        "slug": "jiguani"
      },
      {
        "name": "Manzanillo",
        "slug": "manzanillo"
      },
      {
        "name": "Media Luna",
        "slug": "media-luna"
      },
      {
        "name": "Niquero",
        "slug": "niquero"
      },
      {
        "name": "Pilón",
        "slug": "pilon"
      },
      {
        "name": "Río Cauto",
        "slug": "rio-cauto"
      },
      {
        "name": "Yara",
        "slug": "yara"
      }
    ]
  },
  {
    "code": "CU-13",
    "name": "Santiago de Cuba",
    "slug": "santiago-de-cuba",
    "municipalities": [
      {
        "name": "Contramaestre",
        "slug": "contramaestre"
      },
      {
        "name": "Guamá",
        "slug": "guama"
      },
      {
        "name": "Mella",
        "slug": "mella"
      },
      {
        "name": "Palma Soriano",
        "slug": "palma-soriano"
      },
      {
        "name": "San Luis",
        "slug": "san-luis"
      },
      {
        "name": "Santiago de Cuba",
        "slug": "santiago-de-cuba"
      },
      {
        "name": "Segundo Frente",
        "slug": "segundo-frente"
      },
      {
        "name": "Songo-La Maya",
        "slug": "songo-la-maya"
      },
      {
        "name": "Tercer Frente",
        "slug": "tercer-frente"
      }
    ]
  },
  {
    "code": "CU-14",
    "name": "Guantánamo",
    "slug": "guantanamo",
    "municipalities": [
      {
        "name": "Baracoa",
        "slug": "baracoa"
      },
      {
        "name": "Caimanera",
        "slug": "caimanera"
      },
      {
        "name": "El Salvador",
        "slug": "el-salvador"
      },
      {
        "name": "Guantánamo",
        "slug": "guantanamo"
      },
      {
        "name": "Imías",
        "slug": "imias"
      },
      {
        "name": "Maisí",
        "slug": "maisi"
      },
      {
        "name": "Manuel Tames",
        "slug": "manuel-tames"
      },
      {
        "name": "Niceto Pérez",
        "slug": "niceto-perez"
      },
      {
        "name": "San Antonio del Sur",
        "slug": "san-antonio-del-sur"
      },
      {
        "name": "Yateras",
        "slug": "yateras"
      }
    ]
  },
  {
    "code": "CU-99",
    "name": "Isla de la Juventud",
    "slug": "isla-de-la-juventud",
    "municipalities": [
      {
        "name": "Isla de la Juventud",
        "slug": "isla-de-la-juventud"
      }
    ]
  }
];

export const cubaProvinceCount = cubaProvinces.length;
export const cubaMunicipalityCount = cubaProvinces.reduce((total, province) => total + province.municipalities.length, 0);

export function findCubaProvince(code: string) {
  return cubaProvinces.find((province) => province.code === code);
}
