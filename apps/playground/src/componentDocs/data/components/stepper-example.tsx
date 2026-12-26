import { useState } from "react";
import { Button, Input, Stepper } from "@gridra-ui/react";
import type { StepperItem, StepperProps } from "@gridra-ui/react";

const checkoutSteps: StepperItem[] = [
  { id: "cart", label: "Cart", description: "2 items" },
  { id: "shipping", label: "Shipping", description: "Tokyo, Japan" },
  { id: "payment", label: "Payment", description: "Card ending 4242" },
  { id: "confirm", label: "Confirm" },
];
const setupSteps: StepperItem[] = [
  { id: "account", label: "Account", description: "Create workspace" },
  { id: "profile", label: "Profile", description: "Team details" },
  { id: "preferences", label: "Preferences", description: "Optional" },
  { id: "review", label: "Review", disabled: true },
];

function nextEnabledStep(items: StepperItem[], currentId: string) {
  return items.slice(items.findIndex((item) => item.id === currentId) + 1)
    .find((item) => !item.disabled)?.id;
}

export function StepperExample({ variant }: { variant: NonNullable<StepperProps["variant"]> }) {
  const [checkoutId, setCheckoutId] = useState("payment");
  const [setupId, setSetupId] = useState("profile");
  const nextCheckoutId = nextEnabledStep(checkoutSteps, checkoutId);
  const nextSetupId = nextEnabledStep(setupSteps, setupId);
  return <div style={{ display: "grid", gap: 44, width: "100%", minWidth: 0, padding: 8 }}>
    <Stepper aria-label={`${variant} checkout steps`} variant={variant} items={checkoutSteps}
      currentId={checkoutId} onStepChange={setCheckoutId} />
    <section aria-label="Checkout panel" style={{ border: "1px solid var(--gridra-color-border)", padding: 12 }}>
      <h4 style={{ margin: "0 0 12px" }}>{checkoutSteps.find((step) => step.id === checkoutId)?.label}</h4>
      {checkoutId === "cart" && <Input label="Quantity" type="number" min={1} defaultValue={2} />}
      {checkoutId === "shipping" && <Input label="Shipping address" defaultValue="Tokyo, Japan" />}
      {checkoutId === "payment" && <Input label="Payment card" defaultValue="Card ending 4242" />}
      {checkoutId === "confirm" && <p>Order ready for confirmation.</p>}
    </section>
    <Stepper aria-label={`${variant} setup steps`} variant={variant} items={setupSteps}
      orientation="vertical" currentId={setupId} onStepChange={setSetupId}
      style={{ width: "min(100%, 400px)" }} />
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 }}>
      <Button size="sm" disabled={!nextCheckoutId}
        onClick={() => nextCheckoutId && setCheckoutId(nextCheckoutId)}>Next checkout step</Button>
      <Button size="sm" disabled={!nextSetupId}
        onClick={() => nextSetupId && setSetupId(nextSetupId)}>Next setup step</Button>
      <Button size="sm" variant="ghost" onClick={() => {
        setCheckoutId("payment");
        setSetupId("profile");
      }}>Reset steps</Button>
    </div>
  </div>;
}
