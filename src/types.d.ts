declare module '*.yaml' {
  const value: unknown;
  export default value;
}

declare module '*.yml' {
  const value: unknown;
  export default value;
}

declare module 'world-atlas/land-110m.json' {
  const landTopology: {
    type: 'Topology';
    objects: {
      land: {
        type: 'GeometryCollection';
        geometries: unknown[];
      };
    };
    arcs: unknown[];
    transform?: {
      scale: [number, number];
      translate: [number, number];
    };
  };
  export default landTopology;
}
