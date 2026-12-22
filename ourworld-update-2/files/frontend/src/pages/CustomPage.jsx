import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Wallpaper from "../components/Wallpaper";
import { useSiteContent } from "../hooks/useContent";
import "./HomeTheme.css";

// Shows a page made in Admin → Edit site → Your own pages, at /p/<address>
export default function CustomPage() {
  const { slug } = useParams();
  const { content, loaded } = useSiteContent();
  const page = (Array.isArray(content.customPages) ? content.customPages : []).find((p) => p.slug === slug);

  return (
    <div className="home-page">
      <Wallpaper petals={false} layer={-1} />
      <Navbar />
      <main className="cp">
        {!loaded ? null : page ? (
          <>
            <h1>{page.title}</h1>
            {page.image && <img src={page.image} alt="" />}
            <p>{page.body}</p>
          </>
        ) : (
          <>
            <h1>Page not found</h1>
            <p>This page doesn't exist (any more).</p>
            <p><Link to="/">Back home</Link></p>
          </>
        )}
      </main>
    </div>
  );
}
