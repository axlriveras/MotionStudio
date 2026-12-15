# ElevenLabs Scribe: transcripcion remota

Utiliza la suscripcion y el secreto ELEVENLABS_API_KEY existentes, sin instalar nada en el Mac. Scribe v3 convierte audio real a palabras con tiempos {text,startMs,endMs} en ms. Se preserva la grabacion; solo se envia WAV mono 16 kHz. No hay dependencias npm nuevas.

## Politica de creditos y privacidad

- Ejecucion manual exclusiva desde main; nunca CI ni render. Modo check de solo lectura por defecto. Para transcribir, autorizacion de envio y consumo, confirmacion de Auto Top Up desactivado y comprobacion de que el archivo no fue transcrito previamente.
- GET /v1/user/subscription debe confirmar cuenta activa, al menos 1000 creditos disponibles y max_credit_limit_extension=0. Es una reserva conservadora, no el precio del audio. Si faltan permisos o datos, se bloquea. El estado de Auto Top Up no se puede verificar mediante ese contrato: comprobar en Subscription > ElevenAPI. No se modifican ajustes ni compran creditos. Otra aplicacion podria consumir saldo concurrentemente: no sustituye los limites de cuenta.
- Limite inicial 120 s y 25 MiB; una sola solicitud Scribe por ejecucion y bloqueo de reejecuciones de Actions. No activar edicion de texto, diarizacion ni otros extras. Antes de lanzar otro run, reutilizar la transcripcion existente por SHA-256. No hay cache central automatica; la confirmacion de no duplicacion corresponde al operador.
- Repositorio publico: nunca versionar audio, URLs firmadas, claves o texto. Entrada mediante exactamente un GitHub Actions secret: SCRIBE_AUDIO_B64 (base64 canonico, hasta 48 KiB, adecuado para clips muy breves comprimidos) o SCRIBE_SOURCE_URL (URL HTTPS directa temporal de Drive/Google Storage accesible por runner; no cambiar la comparticion de un archivo privado). No incluir enlaces ni audio en inputs de Actions. Comprobar SHA-256 del archivo exacto antes del envio. Borrar el secreto de fuente al acabar. La clave de ElevenLabs necesita permiso de lectura de usuario/suscripcion y Speech to Text.
- El resultado se cifra con AES-256-GCM y RSA-OAEP-SHA256 para la clave publica suministrada. Solo el JSON cifrado es artefacto, retencion un dia. Mantener la clave privada fuera de Git; no compartirla en inputs ni secretos del repo. Quien tenga la clave privada puede recuperar el contenido. El proveedor puede conservar la transcripcion conforme a su politica; no se promete retencion cero para Creator.

## Solicitud compacta para clips breves

Crear un secreto temporal de Actions llamado `SCRIBE_REQUEST_JSON` con un JSON version 1, campos `audioBase64`, `sourceSha256`, `recipientPublicKey` (PEM o SPKI DER en base64). Maximo 48 KiB para el JSON completo. No versionar el contenido ni pegarlo en inputs publicos. No configurar los otros dos secretos de fuente simultaneamente. Elegir transcribe, dejar source_sha256 y recipient_public_key vacios, seleccionar idioma y las tres confirmaciones; borrar el secreto temporal tras la ejecucion. El formato separado anterior sigue disponible. La clave publica separada tambien admite SPKI DER en base64 de una sola linea.

## Operacion

1. En Actions > ElevenLabs - Transcripcion Scribe, ejecutar check desde main para validar el guard de saldo (sin transcribir). Si falla, revisar permisos, saldo o excedentes.
2. Confirmar Auto Top Up desactivado y autorizacion de tratamiento de audio; configurar uno de los secretos de fuente. Preparar SHA-256 del archivo y una clave PUBLICA RSA de al menos 2048 bits. Guardar la privada de forma segura.
3. Seleccionar transcribe, idioma es, SHA-256, clave publica y las tres confirmaciones. Descargar el artefacto cifrado scribe-encrypted. No reejecutar si falla despues de una posible llamada.
4. En un entorno autorizado, descifrar con decryptTranscript de scripts/scribe.mjs y la clave privada. El objeto contiene sourceSha256, model y words; guardar words.json en almacenamiento privado u out/ (ignorado por Git). Verificar texto y tiempos contra audio antes de elegir las palabras clave y animarlas en Remotion. Reutilizar el JSON durante todas las revisiones.

## Evidencia y limites

Nueve pruebas del adaptador aprobadas en Node 22 con respuestas simuladas, incluidos limites de saldo, HTTP 403/429, cifrado autenticado y tiempos. El workflow check se ejecuto con exito y verifico reserva suficiente y excedentes desactivados; el propietario confirmo Auto Top Up desactivado. Pendiente: CI del cambio de solicitud compacta, prueba de transcripcion real y permiso efectivo de Speech to Text. La integracion de voces y SFX previa no cambia.

Referencias oficiales: https://elevenlabs.io/docs/api-reference/speech-to-text/convert ; https://elevenlabs.io/docs/api-reference/user/subscription/get ; https://elevenlabs.io/docs/overview/administration/pay-as-you-go ; https://elevenlabs.io/pricing/api.
