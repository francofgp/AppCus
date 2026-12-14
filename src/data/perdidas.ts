/**
 * Longitud equivalente de cada accesorio, en metros de caño del mismo diámetro, según el manual de cada marca.
 * Generado por Workbench/projects/cuscus/2026-12-tanda-3-vitruvio/scripts/build-perdidas.py: no editar a mano.
 * Las dos marcas casi nunca coinciden: se usa la de la marca que se instala. `null` = el manual no trae el dato.
 * "Transición a rosca" usa la transición hembra con la rosca usual del diámetro (20 mm → 1/2", 25 mm → 3/4"…).
 */
export type TablaPerdidas = { manual: string; pagina: string; url: string; diametros: string[]; equivalentes: Record<string, Record<string, number | null>> }

export const PERDIDAS: Record<'Sigas' | 'Fusiogas', TablaPerdidas> = {
  "Sigas": {
    "manual": "Manual Técnico Sigas Thermofusión, Grupo Dema (Ferva S.A.), edición 15, mayo 2026.",
    "pagina": "Tabla Nº3, p. 24-25",
    "url": "https://www.grupodema.com.ar/bundles/app/front/images/Manual-Sigas-Thermofusion-07-05-2026.pdf",
    "diametros": [
      "20 mm",
      "25 mm",
      "32 mm",
      "40 mm",
      "50 mm",
      "63 mm",
      "75 mm",
      "90 mm",
      "110 mm"
    ],
    "equivalentes": {
      "Codo 90°": {
        "20 mm": 0.953,
        "25 mm": 0.856,
        "32 mm": 1.191,
        "40 mm": 1.004,
        "50 mm": 1.422,
        "63 mm": 2.283,
        "75 mm": 2.334,
        "90 mm": 2.075,
        "110 mm": 2.115
      },
      "Codo 45°": {
        "20 mm": 0.519,
        "25 mm": 0.583,
        "32 mm": 0.668,
        "40 mm": 0.682,
        "50 mm": 0.315,
        "63 mm": 0.633,
        "75 mm": 0.845,
        "90 mm": 0.719,
        "110 mm": 1.629
      },
      "Te (derivación)": {
        "20 mm": 0.771,
        "25 mm": 0.707,
        "32 mm": 0.928,
        "40 mm": 0.902,
        "50 mm": 1.262,
        "63 mm": 1.662,
        "75 mm": 2.577,
        "90 mm": 2.004,
        "110 mm": 4.269
      },
      "Te (paso)": {
        "20 mm": 0.392,
        "25 mm": 0.222,
        "32 mm": 0.235,
        "40 mm": 0.237,
        "50 mm": 0.27,
        "63 mm": 0.396,
        "75 mm": 0.829,
        "90 mm": 0.985,
        "110 mm": 2.153
      },
      "Cupla": {
        "20 mm": 0.369,
        "25 mm": 0.242,
        "32 mm": 0.408,
        "40 mm": 0.237,
        "50 mm": 0.234,
        "63 mm": 0.162,
        "75 mm": 0.103,
        "90 mm": 0.206,
        "110 mm": 0.224
      },
      "Unión": {
        "20 mm": 0.369,
        "25 mm": 0.242,
        "32 mm": 0.408,
        "40 mm": 0.237,
        "50 mm": 0.234,
        "63 mm": 0.162,
        "75 mm": 0.103,
        "90 mm": 0.206,
        "110 mm": 0.224
      },
      "Llave de paso": {
        "20 mm": 0.678,
        "25 mm": 0.227,
        "32 mm": 0.327,
        "40 mm": 1.159,
        "50 mm": 0.89,
        "63 mm": 0.78,
        "75 mm": null,
        "90 mm": null,
        "110 mm": null
      },
      "Transición a rosca": {
        "20 mm": 0.404,
        "25 mm": 0.397,
        "32 mm": 0.303,
        "40 mm": 0.471,
        "50 mm": 0.498,
        "63 mm": 0.232,
        "75 mm": 0.828,
        "90 mm": 1.98,
        "110 mm": 0.958
      }
    }
  },
  "Fusiogas": {
    "manual": "Manual Técnico Fusiogas, Industrias Saladillo S.A., V.1.2026.",
    "pagina": "tabla de pérdida de carga, p. 18",
    "url": "https://www.industriassaladillo.com.ar/downloads/fusiogas.pdf",
    "diametros": [
      "20 mm",
      "25 mm",
      "32 mm",
      "40 mm",
      "50 mm",
      "63 mm"
    ],
    "equivalentes": {
      "Codo 90°": {
        "20 mm": 0.626,
        "25 mm": 0.83,
        "32 mm": 1.177,
        "40 mm": 0.91,
        "50 mm": 0.28,
        "63 mm": 1.38
      },
      "Codo 45°": {
        "20 mm": 0.419,
        "25 mm": 0.53,
        "32 mm": 0.732,
        "40 mm": 0.61,
        "50 mm": 0.9,
        "63 mm": 0.7
      },
      "Te (derivación)": {
        "20 mm": 0.568,
        "25 mm": 0.749,
        "32 mm": 1.296,
        "40 mm": 1.15,
        "50 mm": 1.3,
        "63 mm": 1.39
      },
      "Te (paso)": {
        "20 mm": 0.308,
        "25 mm": 0.361,
        "32 mm": 0.515,
        "40 mm": 0.21,
        "50 mm": 0.16,
        "63 mm": 0.41
      },
      "Cupla": {
        "20 mm": 0.254,
        "25 mm": 0.332,
        "32 mm": 0.409,
        "40 mm": 0.12,
        "50 mm": 0.13,
        "63 mm": 0.31
      },
      "Unión": {
        "20 mm": 0.254,
        "25 mm": 0.332,
        "32 mm": 0.409,
        "40 mm": 0.12,
        "50 mm": 0.13,
        "63 mm": 0.31
      },
      "Llave de paso": {
        "20 mm": 0.339,
        "25 mm": 0.397,
        "32 mm": 0.567,
        "40 mm": 0.231,
        "50 mm": 0.78,
        "63 mm": 1.19
      },
      "Transición a rosca": {
        "20 mm": 0.319,
        "25 mm": 0.146,
        "32 mm": 0.567,
        "40 mm": 0.13,
        "50 mm": 0.48,
        "63 mm": 0.4
      }
    }
  }
}
