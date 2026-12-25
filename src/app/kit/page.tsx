import Link from "next/link";
import { roleNames } from "@/components/dashboard/menus";
import { SiteFrame } from "@/components/site/site-frame";
import { Button } from "@/components/ui/button";
import { Parts } from "./parts";

export default function Kit() {
  return (
    <SiteFrame>
      <div className="wrap py-14">
        <h1 className="text-display-md">The parts of the site</h1>
        <p className="mt-4 text-lead text-muted-foreground">The same parts inside each dashboard:</p>
        <div className="mt-4 mb-12 flex flex-wrap gap-2">
          {Object.entries(roleNames).map(([role, name]) => (
            <Button key={role} asChild variant="outline" size="md"><Link href={`/kit/dashboard/${role}`}>{name}</Link></Button>
          ))}
        </div>
        <Parts />
      </div>
    </SiteFrame>
  );
}
