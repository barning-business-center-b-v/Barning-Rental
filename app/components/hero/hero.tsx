import Link from "next/link";
import { Button } from "@base-ui/react";

export default function Hero() {
  return (
    <section>
      <div>
        <div>
          <p>text</p>
          <h1>titel</h1>
          <p>meer text</p>
          <Button>
            <Link href="/aanvraag">Beschikbaarheid aanvragen</Link>
          </Button>
        </div>
        <div>dit is een foto</div>
      </div>
    </section>
  );
}
