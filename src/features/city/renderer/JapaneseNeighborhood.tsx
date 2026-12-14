
function Box({ p, s, color }: { p: [number, number, number]; s: [number, number, number]; color: string }) {
  return <mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={color} roughness={0.85}/></mesh>;
}

export function JapaneseHouse({ variant = 0, level = 1 }: { variant?: number; level?: number }) {
  const roof = ['#607e90', '#7e8273', '#a37860'][variant % 3];
  const h = 0.68 + (level - 1) * 0.18;
  return <group>
    <Box p={[0, 0.025, 0]} s={[0.96, 0.05, 0.94]} color="#c6c9bd"/>
    <Box p={[0, h / 2, 0]} s={[0.72, h, 0.65]} color={variant % 2 ? '#f0ead9' : '#e1e5df'}/>
    <Box p={[0, 0.18, 0.332]} s={[0.15, 0.34, 0.03]} color="#775b45"/>
    {[-0.24, 0.24].map(x => <group key={x}>
      <Box p={[x, h * 0.7, 0.335]} s={[0.17, 0.2, 0.025]} color="#537789"/>
      <Box p={[x, h * 0.7, 0.355]} s={[0.012, 0.2, 0.025]} color="#e5dfcf"/>
      <Box p={[x, h * 0.7, -0.335]} s={[0.17, 0.2, 0.025]} color="#66899a"/>
    </group>)}
    <Box p={[0.365, h * 0.65, 0]} s={[0.02, 0.22, 0.3]} color="#6a8790"/>
    <Box p={[0, h * 0.46, 0.36]} s={[0.76, 0.035, 0.1]} color="#746654"/>
    {[-1, 1].map(side => <group key={side} position={[0, h + 0.11, side * 0.195]} rotation={[side * 0.48, 0, 0]}>
      <Box p={[0, 0, 0]} s={[0.9, 0.045, 0.46]} color={roof}/>
      {Array.from({ length: 9 }, (_, i) => <Box key={i} p={[-0.4 + i * 0.1, 0.027, 0]} s={[0.016, 0.018, 0.46]} color={roof}/>)}
    </group>)}
    <Box p={[0, h + 0.22, 0]} s={[0.93, 0.055, 0.055]} color={roof}/>
    <Box p={[-0.38, 0.13, -0.18]} s={[0.06, 0.26, 0.52]} color="#b8bba9"/>
    <Box p={[0, 0.065, 0.44]} s={[0.72, 0.1, 0.09]} color="#b6baa8"/>
  </group>;
}

export function GardenTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <Box p={[0, 0.3, 0]} s={[0.07, 0.6, 0.07]} color="#88765a"/>
    {[[-0.14, 0.65, 0, 0.29], [0.16, 0.73, 0.06, 0.3], [0, 0.9, -0.05, 0.28]].map(([x,y,z,r], i) =>
      <mesh key={i} position={[x,y,z]} castShadow><icosahedronGeometry args={[r,1]}/><meshStandardMaterial color={['#66954d','#84ad54','#4c854b'][i]} roughness={1}/></mesh>)}
  </group>;
}

/** Scenery stays outside the playable grid and never grants resources. */
export function JapaneseNeighborhood() {
  return <group>
    <Box p={[0,-0.45,0]} s={[52,0.3,52]} color="#a7bc82"/>
    <Box p={[0,-0.23,-9.2]} s={[26,0.12,1.3]} color="#919a99"/>
    <Box p={[-9.2,-0.23,0]} s={[1.3,0.12,26]} color="#919a99"/>
    {[-8.48,-9.92].map(x => <Box key={x} p={[x,-0.14,0]} s={[0.12,0.08,26]} color="#dce0d2"/>)}
    {Array.from({length: 12}, (_,i) => <group key={i}>
      <Box p={[-9.2,-0.16,-12+i*2]} s={[0.035,0.015,0.6]} color="#f7f4df"/>
      <Box p={[-12+i*2,-0.16,-9.2]} s={[0.6,0.015,0.035]} color="#f7f4df"/>
    </group>)}
    {Array.from({length: 7}, (_,i) => <group key={i}>
      <group position={[-7.5+i*2.5,-0.2,-11.3]} scale={1.7}><JapaneseHouse variant={i}/></group>
      <group position={[-11.3,-0.2,-7.5+i*2.5]} rotation={[0,Math.PI/2,0]} scale={1.7}><JapaneseHouse variant={i+1}/></group>
      <GardenTree position={[-8.1+i*2.5,-0.2,-12.3]} scale={1.5}/>
      <GardenTree position={[-12.5,-0.2,-7.8+i*2.5]} scale={1.7}/>
    </group>)}
    {Array.from({length: 12},(_,i) => <GardenTree key={i} position={[8.7+(i%2)*1.3,-0.2,-7+i*1.4]} scale={1.1+(i%3)*0.25}/>)}
    {Array.from({length: 6},(_,i) => <mesh key={i} position={[-18+i*8,0,-23]} scale={[7,3+(i%3),5]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={i%2 ? '#8ca87b' : '#739b7b'} roughness={1}/></mesh>)}
  </group>;
}
