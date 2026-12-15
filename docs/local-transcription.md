# Transcripción local de audio y video

Ruta opcional para grabaciones reales: Faster Whisper 1.2.1, CTranslate2, CPU INT8, modelo multilingüe local. No usa la API de OpenAI, no requiere credenciales ni envía el contenido del archivo a un proveedor. La instalación y descarga inicial de pesos sí requieren internet. No instalar ni descargar durante CI o render. No se incluye el modelo en Git.

## Preparación en macOS o Linux

Desde la raíz de MotionStudio, con Python 3.11 o 3.12 recomendado:

```bash
python3 -m venv .cache/whisper-venv
source .cache/whisper-venv/bin/activate
python -m pip install 'faster-whisper==1.2.1'
python -c "from huggingface_hub import snapshot_download; snapshot_download('Systran/faster-whisper-small', revision='536b066', local_dir='.cache/whisper-models/small', allow_patterns=['config.json','model.bin','tokenizer.json','vocabulary.*','preprocessor_config.json'])"
```

El modelo small multilingüe tiene aproximadamente 486 MB en disco; para prototipos se puede preparar base multilingüe con la misma estructura (no usar variantes .en para español). No se fija un lock de dependencias Python transitivas: entorno separado y opcional, sin cambiar npm. Registrar versiones instaladas con `python -m pip freeze` cuando se valide en el equipo de producción. Revisar licencias y procedencia del modelo. Fuentes: https://github.com/SYSTRAN/faster-whisper/tree/v1.2.1 y https://huggingface.co/Systran/faster-whisper-small/tree/536b066.

## Ejecución sin conexión

```bash
source .cache/whisper-venv/bin/activate
npm run audio:transcribe:local -- '/ruta/al/video.mov' out/words.json --model-dir .cache/whisper-models/small --language es
```

El script lee audio o video local con PyAV, solicita marcas por palabra y guarda una lista de objetos `{text,startMs,endMs}` en milisegundos desde el inicio del archivo, compatible con el contrato editorial. La salida debe estar en `out/` (ignorado por Git) o en la carpeta pública de la marca/proyecto. Nunca se sobrescriben archivos. Preferir `out/` para transcripciones confidenciales. No se recorta la grabación, no se genera texto de relleno y se detiene ante marcas inválidas o ausencia de palabras. No usar el JSON como cita comprobada hasta escuchar y revisar el contenido y los tiempos. Ajustar los tiempos a la composición si se recorta o desplaza el clip.

Para motion graphics: seleccionar palabras o frases de la transcripción revisada, conservar la ortografía, convertir milisegundos a fotogramas con los FPS reales y usar esos intervalos para los acentos de tipografía. Rotoscopia y segmentación requieren un paso visual aparte; esta herramienta no los realiza.

## Comprobaciones

```bash
npm run test:transcription:local
```

Pruebas locales de contrato con modelo simulado: cuatro casos aprobados (formato, marcas inválidas, rutas/no sobrescritura y parámetros offline). No prueban la precisión del reconocimiento. Pendiente: instalar pesos y ejecutar sobre una grabación autorizada con revisión de audio real. El entorno de edición de este cambio no dispone de acceso de red ni modelo instalado. El adaptador de API existente (`audio:transcribe --allow-paid`) queda sin cambios y separado.
