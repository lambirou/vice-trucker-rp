import { HitchSession } from "./application/session";
import { coupling, fleet } from "./adapters/vehicles";
import { display, run } from "./adapters/vicejs";

run(new HitchSession(fleet, coupling, display));
