// Caja con estilo de tarjeta para envolver contenido.
function Card({ children }) {
  return (
    <article className="tarjeta">
      {children}
    </article>
  );
}

export default Card;
