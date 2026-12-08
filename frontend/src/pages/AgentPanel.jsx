export default function AgentPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Agent Panel</h1>
        <p className="subtitle">
          Delivery agent workspace for managing parcel transit statuses and hub operations.
        </p>
      </div>

      <div className="card">
        <h2>Parcel Status Updates</h2>
        <p className="subtitle">
          Status transition controls (`booked` → `in-transit` → `out-for-delivery` → `delivered`) will be connected here.
        </p>
      </div>
    </section>
  );
}
