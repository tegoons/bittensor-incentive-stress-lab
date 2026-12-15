import { registerRoot } from "remotion";
import React from "react";
import { StressLabComposition } from "./Demo";

const Root: React.FC = () => React.createElement(StressLabComposition);
registerRoot(Root);
