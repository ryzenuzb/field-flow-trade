import { Sprout, Cpu, ShoppingCart } from "lucide-react";

/** Decorative labels over the generated farm illustration; no live-data claims. */
export default function AgriculturalScene() {
  return (
    <div className="hero-scene farm-scene" aria-hidden="true">
      <div className="farm-scene-orbit" />
      <div className="scene-label farm-label-smart"><span className="farm-label-icon"><Sprout size={24} /></span><div><strong>Aqlli dehqonchilik</strong><span>Tabiat va texnologiya</span></div></div>
      <div className="scene-label farm-label-ai"><span className="farm-label-icon"><Cpu size={24} /></span><div><strong>AI Agro Yordamchi</strong><span>Sun’iy intellekt<br />yordamida tahlil</span></div></div>
      <div className="scene-label farm-label-market"><span className="farm-label-icon"><ShoppingCart size={24} /></span><div><strong>Bevosita savdo</strong><span>Fermerdan xaridorga</span></div></div>
    </div>
  );
}