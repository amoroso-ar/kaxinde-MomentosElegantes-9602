import { lazy, Suspense, useState } from "react";
import { Box, RotateCcw } from "lucide-react";
import { media } from "../config/content";
const Scene = lazy(() => import("./floral-scene"));
export default function Floral() {
  const [playing, setPlaying] = useState(false);
  const [broken, setBroken] = useState(false);
  const [ready, setReady] = useState(false);
  const [angle, setAngle] = useState(0);
  return (
    <article className="floral-card">
      <div className="floral-stage">
        <img
          src={media.centerpiece}
          alt="Arranjo floral ilustrativo num pedestal dourado"
          fetchPriority="high"
        />
        {playing && !broken && (
          <Suspense fallback={null}>
            <Scene angle={angle} onReady={setReady} onFail={setBroken} />
          </Suspense>
        )}
      </div>
      <div className="floral-caption">
        <div>
          <p className="eyebrow">Estudo Espacial 3D · Demo</p>
          <h2>
            <span className="desktop-only">Centro de Mesa Escultural</span>
            <span className="tablet-only">Centro Escultural</span>
            <span className="mobile-only">Arquitectura Floral Tridimensional</span>
          </h2>
          <p>Orquídeas, flores de jardim e latão escovado.</p>
        </div>
        <button
          className="icon-btn floral-toggle"
          onClick={() => {
            setPlaying(!playing);
            setBroken(false);
            setReady(false);
            setAngle(0);
          }}
          aria-label={playing ? "Voltar à fotografia" : "Visualizar composição em 3D"}
          aria-pressed={playing}
        >
          {playing ? (
            <>
              <RotateCcw size={19} />
              <span>Foto</span>
            </>
          ) : (
            <>
              <Box size={21} />
              <span>Ver em 3D</span>
            </>
          )}
        </button>
      </div>
      {playing &&
        (broken ? (
          <output className="scene-status">
            WebGL indisponível. A fotografia continua visível.
          </output>
        ) : ready ? (
          <label className="scene-control">
            Rodar composição{" "}
            <input
              type="range"
              aria-label="Rodar composição"
              min={-180}
              max={180}
              value={angle}
              onChange={(e) => setAngle(+e.target.value)}
            />
          </label>
        ) : (
          <output className="scene-status">A preparar o estudo 3D…</output>
        ))}
    </article>
  );
}
