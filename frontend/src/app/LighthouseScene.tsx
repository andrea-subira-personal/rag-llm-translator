import "./lighthouse.css";

/** A drawing made only with CSS: a lighthouse, by day or by night as the theme. */
export default function LighthouseScene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="day-sky" />
      <div className="stars" />
      <div className="island">
        <div className="sun" />
        <div className="moon" />
        <div className="cloud cloud-far" />
        <div className="cloud cloud-near" />
        <div className="gull" />
        <div className="gull gull-far" />
        <div className="beam beam-left" />
        <div className="beam beam-right" />
        <div className="tower">
          <i className="window" />
          <i className="window window-low" />
          <i className="door" />
        </div>
        <div className="railing" />
        <div className="lantern" />
        <div className="dome" />
        <div className="cottage">
          <i className="chimney" />
          <i className="roof" />
        </div>
        <div className="cliff" />
        <div className="boat">
          <i className="sail" />
          <i className="sail sail-small" />
          <i className="hull" />
        </div>
      </div>
      <div className="wave wave-far" />
      <div className="wave wave-middle" />
      <div className="wave wave-near" />
    </div>
  );
}
