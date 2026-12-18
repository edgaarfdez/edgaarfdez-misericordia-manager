// Mantener el recorrido, su parametrización y su duración. La altura de una
// cuerda recta entre puntos del itinerario puede entrar en la rasante intermedia.
export function recorrido29(T,routePath,transitable){
  const path = new T.CurvePath();
  routePath.slice(1).forEach(([x, z], i) => {
    const [u, v] = routePath[i];
    path.add(
      new T.LineCurve3(
        new T.Vector3(u, transitable(u, v).y + 0.93, v),
        new T.Vector3(x, transitable(x, z).y + 0.93, z),
      ),
    );
  });
  const punto = path.getPoint.bind(path);
  path.getPoint = (t, target) => {
    const p = punto(t, target);
    if (p) p.y = transitable(p.x, p.z).y + 0.93;
    return p;
  };
  return path;
}
