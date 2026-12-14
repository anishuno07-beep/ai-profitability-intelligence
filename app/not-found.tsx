import { EmptyState } from "@/components/ui/States";
import { LinkButton } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <EmptyState
      title="Page not found"
      description="The page you’re looking for doesn’t exist."
      actions={<LinkButton href="/" variant="primary">Back to dashboard</LinkButton>}
    />
  );
}
