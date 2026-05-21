# Roadmap - M&P Time Architects

## Objetivo

Convertir la app de relojes M&P en una aplicacion freemium lista para publicarse en Google Play Store, con autenticacion mediante Firebase, datos protegidos en Firestore y monetizacion premium.

## Estrategia Freemium

### Catalogo inicial

- 10 plantillas de reloj en total.
- 4 plantillas gratis para demostrar valor y facilitar adopcion.
- 6 plantillas premium bloqueadas con etiqueta visual de corona.
- Navegacion completa del catalogo aun cuando una plantilla premium este bloqueada.

### Plantillas gratis

- Grandmaster Steel
- Minimalist Orbit
- Marine Chronometer
- Bauhaus Ceramic

### Plantillas premium

- Neon Matrix
- Blueprint Engineer
- Gravity Liquid
- Aurora Skeleton
- Racing Carbon GT
- Lunar Phase

## Fase 1 - Producto Base

- Consolidar el registro central de plantillas en `src/layoutRegistry.tsx`.
- Mantener metadata, componente visual, estado premium, presets y textos en una sola fuente de verdad.
- Etiquetar claramente las plantillas premium.
- Permitir preview navegable de plantillas bloqueadas.
- Mantener seleccionables todas las plantillas gratis.
- Crear una pantalla o modal Premium con beneficios claros.

## Fase 2 - Login Firebase

### Autenticacion

- Habilitar Firebase Authentication.
- Soportar email/password.
- Evaluar Google Sign-In para reducir friccion.
- Sincronizar estado de sesion con la UI.

### Modelo Firestore sugerido

```txt
users/{uid}
  email
  displayName
  isPremium
  premiumProvider
  stripeCustomerId
  playBillingToken
  createdAt
  updatedAt

users/{uid}/preferences/main
  activeLayout
  favorites
  themeSettings
  soundSettings

users/{uid}/sessions/{sessionId}
  type
  duration
  notes
  createdAt
```

### Reglas de seguridad

- Cada usuario solo puede leer y escribir sus propios documentos.
- El cliente no puede modificar `isPremium`, `premiumProvider`, `stripeCustomerId` ni tokens de compra.
- Los campos de premium solo deben actualizarse desde backend confiable.

## Fase 3 - Monetizacion

### Consideracion clave para Google Play

Si la app se distribuye por Google Play y vende acceso a funciones digitales dentro de la app, normalmente debe usar Google Play Billing salvo excepciones o programas especificos permitidos por Google.

### Arquitectura recomendada

- Android en Play Store: usar Google Play Billing para compras dentro de la app.
- Web o portal externo: usar Stripe Checkout o Stripe Subscriptions.
- Backend comun: actualizar Firestore cuando una compra sea valida.

### Planes sugeridos

- Gratis: 4 plantillas, personalizacion basica y guardado local.
- Premium mensual: todas las plantillas premium y futuras plantillas.
- Premium anual: mismo acceso con descuento.
- Futuro: paquetes tematicos o pago unico por plantilla.

## Fase 4 - Backend

### Opcion recomendada

Firebase Cloud Functions o Cloud Run con Node/Express.

### Endpoints minimos

```txt
POST /create-checkout-session
POST /stripe-webhook
GET /me/subscription
POST /billing-portal
POST /play-billing/verify
```

### Flujo Stripe

1. Usuario inicia sesion.
2. Frontend solicita una Checkout Session al backend.
3. Backend crea la sesion en Stripe.
4. Usuario completa el pago.
5. Stripe envia webhook firmado.
6. Backend valida la firma y actualiza Firestore.
7. La app escucha Firestore y desbloquea Premium.

### Flujo Google Play Billing

1. Usuario compra desde la app Android.
2. La app recibe purchase token.
3. La app envia el token al backend.
4. Backend valida la compra con Google Play Developer API.
5. Backend actualiza `users/{uid}.isPremium`.
6. Firestore propaga el cambio a la app.

## Fase 5 - App Android

### Empaquetado

- Usar Capacitor para convertir la app React/Vite en Android.
- Configurar nombre, iconos adaptativos y splash screen.
- Generar Android App Bundle (`.aab`) firmado.

### Integraciones

- Firebase Auth.
- Firestore.
- App Check.
- Google Play Billing.
- Deep links o retorno seguro desde Stripe para la version web.

## Fase 6 - Seguridad

- No guardar claves secretas en frontend.
- Verificar webhooks Stripe con firma.
- Validar compras de Google Play desde backend.
- Activar Firestore Security Rules estrictas.
- Activar Firebase App Check.
- Agregar rate limit a endpoints sensibles.
- Registrar eventos de compra y cambios de premium.
- Preparar manejo de cancelaciones, reembolsos y expiracion de suscripciones.

## Fase 7 - Play Store

### Preparacion

- Politica de privacidad.
- Terminos de uso.
- Formulario Data Safety.
- Capturas para telefono.
- Icono de app.
- Descripcion corta y larga.
- Cuenta de pruebas para revision.

### Lanzamiento

- Internal testing.
- Closed testing.
- Revision de pagos.
- Revision de privacidad.
- Produccion gradual: 10%, 25%, 50%, 100%.

## Checklist Tecnico

- [x] Catalogo centralizado en `layoutRegistry`.
- [x] 10 plantillas iniciales.
- [x] 4 plantillas gratis.
- [x] 6 plantillas premium.
- [x] UI con bloqueo premium.
- [ ] Login Firebase real completo.
- [ ] Reglas Firestore endurecidas.
- [ ] Backend de suscripcion.
- [ ] Stripe Checkout para web.
- [ ] Google Play Billing para Android.
- [ ] Validacion de compras en backend.
- [ ] Capacitor Android.
- [ ] App Bundle firmado.
- [ ] Politica de privacidad.
- [ ] Testing cerrado en Play Console.

## Prioridad Recomendada

1. Cerrar experiencia freemium en la app.
2. Implementar Firebase Auth real.
3. Proteger Firestore con reglas finales.
4. Crear backend de premium.
5. Integrar Stripe para web.
6. Integrar Google Play Billing para Android.
7. Empaquetar con Capacitor.
8. Publicar en testing cerrado.
9. Iterar con feedback.
10. Lanzar a produccion gradual.
