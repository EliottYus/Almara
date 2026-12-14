// ------medidor que muestra si la contrasena es debil, intermedia o fuerte------
import { evaluarContrasena } from '../../utils/contrasena.js';

const TEXTOS = { debil: 'Débil', intermedia: 'Intermedia', fuerte: 'Fuerte' };

const REQUISITOS = [
  ['largo', '8 caracteres o más'],
  ['minuscula', 'Una minúscula'],
  ['mayuscula', 'Una mayúscula'],
  ['numero', 'Un número'],
  ['simbolo', 'Un símbolo'],
];

// ------se dibuja mientras la persona escribe la contrasena------
export function MedidorContrasena({ contrasena }) {
  if (!contrasena) return null;
  const { nivel, criterios } = evaluarContrasena(contrasena);

  return (
    <div className={`medidor ${nivel}`} aria-live="polite">
      <div className="medidor-barra">
        <div className="medidor-relleno" />
      </div>
      <span className="medidor-texto">Seguridad: {TEXTOS[nivel]}</span>
      <ul className="medidor-lista">
        {REQUISITOS.map(([clave, texto]) => (
          <li key={clave} className={criterios[clave] ? 'cumple' : ''}>
            {criterios[clave] ? '✓' : '○'} {texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
