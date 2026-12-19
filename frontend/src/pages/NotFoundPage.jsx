import "./NotFoundPage.css";

export default function NotFoundPage() {
  return (
    <div className="nf-page">
      <div className="nf-box">
        <div className="nf-code">404</div>
        <div className="nf-divider" />
        <div className="nf-right">
          <h1 className="nf-title">This site can't be reached</h1>
          <p className="nf-sub">
            The requested URL was not found on this server.
          </p>
          <p className="nf-detail">
            DNS_PROBE_FINISHED_NXDOMAIN
          </p>
        </div>
      </div>
      <p className="nf-footer">
        ERR_NAME_NOT_RESOLVED
      </p>
    </div>
  );
}