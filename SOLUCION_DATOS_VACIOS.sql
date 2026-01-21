-- INSTRUCCIONES PARA SOLUCIONAR EL PROBLEMA DE DATOS VACÍOS
--
-- El problema es que Supabase tiene activado "Row Level Security" (RLS) por defecto.
-- Esto significa que aunque la conexión sea exitosa (Status 200), la base de datos
-- devuelve una lista vacía [] porque el usuario "anon" (el dashboard) no tiene
-- permiso explícito para LEER (SELECT) los datos.

-- Copia y pega el siguiente código en el "SQL Editor" de tu panel de Supabase
-- para habilitar la lectura de la tabla rsvp_responses.

-- Opción 1: Permitir lectura pública (Cualquiera puede ver las respuestas)
-- Útil para este dashboard sencillo.
CREATE POLICY "Permitir lectura publica dashboard"
ON public.rsvp_responses
FOR SELECT
TO anon, authenticated
USING (true);

-- NOTA: Si ya existe una política, es posible que necesites borrarla o modificarla.
-- Para ver las políticas existentes puedes ejecutar:
-- SELECT * FROM pg_policies WHERE tablename = 'rsvp_responses';
