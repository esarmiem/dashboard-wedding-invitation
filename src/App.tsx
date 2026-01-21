import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { Loader2, Users, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

// Definimos una interfaz flexible por ahora
interface RSVPResponse {
  id: string | number;
  created_at: string;
  // Campos conocidos del formulario
  nombre_completo?: string;
  email?: string;
  asistira?: string;
  ceremonia?: boolean;
  vegetariano?: boolean;
  sin_gluten?: boolean;
  vegano?: boolean;
  sin_lactosa?: boolean;
  otras_alergias?: string;
  comentarios?: string;
  // Permitir otros campos dinámicos de forma segura
  [key: string]: string | number | boolean | undefined | null;
}

function App() {
  const [responses, setResponses] = useState<RSVPResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResponses = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('rsvp_responses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setResponses(data || []);
      console.log('Datos cargados:', data);
    } catch (err: unknown) {
      console.error('Error fetching responses:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar las respuestas';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResponses();
  }, []);

  // Calcular estadísticas simples
  const total = responses.length;
  // Buscamos campos comunes como 'attending', 'is_attending', 'asistencia' para determinar asistencia
  const getAttendanceStatus = (response: RSVPResponse): boolean | null => {
     // Verificamos explícitamente el tipo booleano
     if (typeof response.attending === 'boolean') return response.attending;
     if (typeof response.is_attending === 'boolean') return response.is_attending;
     
     // Para 'asistira' que puede ser string 'si'/'no'
     if (response.asistira === 'si') return true;
     if (response.asistira === 'no') return false;
     
     // Si es un booleano directo en asistira (por compatibilidad)
     if (typeof response.asistira === 'boolean') return response.asistira;
     
     return null;
  };

  const attendingCount = responses.filter(r => getAttendanceStatus(r) === true).length;
  const notAttendingCount = responses.filter(r => getAttendanceStatus(r) === false).length;

  // Obtener columnas dinámicamente, pero moviendo id y created_at al final
  const getColumns = () => {
    if (responses.length === 0) return [];
    
    const allColumns = Object.keys(responses[0]);
    const endColumns = ['created_at', 'id'];
    
    // Filtramos las columnas que no sean id ni created_at
    const mainColumns = allColumns.filter(col => !endColumns.includes(col));
    
    // Retornamos primero las principales y luego las que van al final
    return [...mainColumns, ...endColumns.filter(col => allColumns.includes(col))];
  };

  const columns = getColumns();

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-900 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Boda Juan & Karla</h1>
            <p className="text-gray-500 mt-2">Respuestas RSVP en tiempo real</p>
          </div>
          <button
            onClick={fetchResponses}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
          >
            <RefreshCw size={18} /> Actualizar
          </button>
        </header>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r shadow-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <XCircle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700 font-medium">
                  Error al cargar datos
                </p>
                <p className="text-sm text-red-600 mt-1">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Respuestas</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{total}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-full text-blue-600">
                <Users size={24} />
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Asistirán</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{attendingCount}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-full text-green-600">
                <CheckCircle size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">No Asistirán</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{notAttendingCount}</p>
              </div>
              <div className="p-3 bg-red-50 rounded-full text-red-600">
                <XCircle size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h2 className="text-lg font-semibold text-gray-900">Detalle de Respuestas</h2>
          </div>
          
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex flex-col justify-center items-center p-12 text-gray-500">
                <Loader2 className="animate-spin text-indigo-600 mb-3" size={32} />
                <p>Cargando respuestas...</p>
              </div>
            ) : responses.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                No hay respuestas registradas aún.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                    {columns.map(col => (
                      <th key={col} className="px-6 py-3 font-semibold">
                        {col.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {responses.map((response) => (
                    <tr key={response.id} className="hover:bg-gray-50 transition-colors">
                      {columns.map(col => (
                        <td key={`${response.id}-${col}`} className="px-6 py-4 text-sm text-gray-700 whitespace-nowrap">
                          {(() => {
                            const val = response[col];
                            if (typeof val === 'boolean') {
                              return val 
                                ? <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Sí</span> 
                                : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">No</span>;
                            }
                            if (col === 'created_at' && typeof val === 'string') {
                              return new Date(val).toLocaleString();
                            }
                            if (typeof val === 'object' && val !== null) {
                              return JSON.stringify(val);
                            }
                            return String(val);
                          })()}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
