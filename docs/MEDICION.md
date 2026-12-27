# Medición, cookies y privacidad

El sitio de Axenor puede medir visitas y campañas con Google Analytics 4, Google Tag Manager, Google Ads y Meta Pixel. **Nada se carga por defecto:** cada herramienta se enciende con una variable y solo corre si el visitante dio su permiso en el aviso de cookies.

## Encender una herramienta

El sitio se compila en GitHub Actions (`.github/workflows/deploy.yml`) y sube a Cloudflare ya compilado. Por eso las variables van en **GitHub**, no en Cloudflare: en el repositorio, Settings › Secrets and variables › Actions › pestaña Variables › New repository variable. Ponga el nombre de la tabla y su valor, y vuelva a desplegar: en Actions, abra la última ejecución de `master` y elija «Re-run all jobs», o espere al siguiente cambio que llegue a `master`. Son valores públicos: quedan en el código que recibe el navegador. Si prefiere guardarlas como Secrets, el flujo también las lee de ahí.

| Variable | Qué enciende | Forma del valor |
|---|---|---|
| `VITE_GA_ID` | Google Analytics 4 | `G-XXXXXXXXXX` |
| `VITE_GTM_ID` | Google Tag Manager | `GTM-XXXXXXX` |
| `VITE_GOOGLE_ADS_ID` | Google Ads | `AW-XXXXXXXXXX` |
| `VITE_GOOGLE_ADS_CONVERSION_LABEL` | La conversión de Ads | la etiqueta de la conversión |
| `VITE_META_PIXEL_ID` | Meta Pixel | el número del píxel |
| `VITE_CF_BEACON_TOKEN` | Cloudflare Web Analytics: cuenta visitas **sin cookies** | el token del sitio en Cloudflare › Web Analytics |

Sin ninguna variable de Google ni de Meta, el aviso de cookies no aparece fuera de Europa: no hay cookies que aceptar. El Centro de privacidad sigue disponible en el pie.

## Cómo se pide el permiso

- **Aviso de cookies:** aceptar todo, rechazar todo o elegir (medición y publicidad por separado).
- **Fuera de Europa:** el aviso informa y, si la persona sigue navegando (se desplaza o hace clic después de un segundo y medio con el aviso a la vista), se entiende que acepta las cookies de **medición**. Es la «conducta inequívoca» del Decreto 1377 de 2013, art. 7. La publicidad nunca se activa así: exige el botón.
- **En Europa** (Espacio Económico Europeo, Reino Unido y Suiza): nada se carga sin un sí expreso, como pide el RGPD. Tampoco el contador sin cookies.
- **Cómo sabe el sitio dónde está el visitante:** por la zona horaria del navegador (`src/lib/region.ts`), sin consultar la IP. Toda zona «Europe/…» cuenta como Europa.
- **Rechazar** apaga todo y borra las cookies que se hubieran instalado. Cuesta el mismo clic que aceptar.
- **Contador sin cookies** (Cloudflare Web Analytics): no guarda ni lee nada en el navegador y no identifica a nadie, por eso fuera de Europa está siempre activo. Da visitas, páginas, origen y velocidad aunque la persona rechace las cookies.
- **Consent Mode v2 de Google:** arranca con todo denegado y se actualiza con la decisión.
- **Global Privacy Control:** si el navegador envía la señal, la publicidad queda apagada sin preguntar.
- **Centro de privacidad** (en el pie y en la política): cambiar la decisión, «no vender ni compartir» y el uso de datos para modelos de IA.

## Dónde está cada cosa

- Carga de herramientas y eventos: `src/lib/tracking.ts`.
- Decisión del visitante: `src/store/usePrivacyStore.ts`.
- Aviso y Centro de privacidad: `src/components/analytics/` y `src/components/privacy/PrivacyCenter.tsx`.
- Política: `src/pages/PrivacyPolicy.tsx` (español e inglés). La decide Martín: todo cambio de texto pasa por él.
- Sede y horario que se muestran en el pie: `OFFICE`, en `src/data/company.ts`, y el JSON-LD `Organization` de `index.html`.

## Confirmado el 27-dic-2026

- Tomás confirmó la sede (`Cl. 106 # 7A-19, Usaquén`), el horario (todos los días, de 7:00 a. m. a 8:00 p. m.) y los textos de la política. El horario ya está en los datos estructurados de `index.html`.
- La regla de consentimiento por región de arriba es una decisión de Tomás del mismo día: medir desde el primer momento donde la ley lo permite.
