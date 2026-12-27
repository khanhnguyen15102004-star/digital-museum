
import { Text } from '@react-three/drei';

type ExhibitData = {
  name: string;
  period: string;
  type: number;
  color: string;
};

const frenchExhibits: ExhibitData[] = [
  { name: 'Trống đồng', period: 'Văn hóa Việt', type: 0, color: '#a4773e' },
  { name: 'Tượng chiến sĩ', period: 'Kháng chiến chống Pháp', type: 1, color: '#94836b' },
  { name: 'Mũ bộ đội', period: 'Kháng chiến chống Pháp', type: 2, color: '#536044' },
  { name: 'Bản đồ chiến dịch', period: 'Chiến dịch lịch sử', type: 3, color: '#c8b58b' },
  { name: 'Súng trường trưng bày', period: 'Quân trang lịch sử', type: 4, color: '#554633' },
  { name: 'Máy điện đàm', period: 'Thông tin liên lạc', type: 5, color: '#4b5145' },
  { name: 'Hòm quân dụng', period: 'Quân trang lịch sử', type: 6, color: '#65523a' },
  { name: 'Huân chương', period: 'Lịch sử quân đội', type: 7, color: '#c49a55' },
  { name: 'Tư liệu chiến dịch', period: 'Tư liệu lịch sử', type: 8, color: '#b9a17c' },
  { name: 'Mô hình pháo đài', period: 'Di tích lịch sử', type: 9, color: '#817969' },
];

const americanExhibits: ExhibitData[] = [
  { name: 'Mũ giải phóng quân', period: 'Kháng chiến chống Mỹ', type: 2, color: '#536044' },
  { name: 'Radio chiến trường', period: 'Thông tin liên lạc', type: 5, color: '#4b5145' },
  { name: 'Bản đồ đường Trường Sơn', period: 'Tuyến vận tải lịch sử', type: 3, color: '#c8b58b' },
  { name: 'Mô hình xe vận tải', period: 'Hậu cần chiến trường', type: 9, color: '#536044' },
  { name: 'Hòm quân dụng', period: 'Quân trang lịch sử', type: 6, color: '#65523a' },
  { name: 'Tượng người lính', period: 'Kháng chiến chống Mỹ', type: 1, color: '#94836b' },
  { name: 'Sổ tay chiến sĩ', period: 'Tư liệu lịch sử', type: 8, color: '#b9a17c' },
  { name: 'Huân chương chiến công', period: 'Lịch sử quân đội', type: 7, color: '#c49a55' },
  { name: 'Mô hình xe tăng', period: 'Hiện vật quân sự', type: 9, color: '#536044' },
  { name: 'Di vật chiến trường', period: 'Kháng chiến chống Mỹ', type: 0, color: '#a4773e' },
];

function Pedestal({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.9, 1.5]} />
        <meshStandardMaterial color="#514638" roughness={0.4} />
      </mesh>

      <mesh position={[0, 0.92, 0]}>
        <boxGeometry args={[1.58, 0.08, 1.58]} />
        <meshStandardMaterial
          color="#bda06b"
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>

      <mesh position={[0, 1.65, 0]}>
        <boxGeometry args={[1.35, 1.35, 1.35]} />
        <meshPhysicalMaterial
          color="#c8d9d7"
          transparent
          opacity={0.1}
          roughness={0.05}
          transmission={0.15}
        />
      </mesh>

      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 1.65, 0]}>
          <boxGeometry args={[0.035, 1.4, 1.4]} />
          <meshStandardMaterial color="#b99a69" metalness={0.65} />
        </mesh>
      ))}

      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0, 1.65, z]}>
          <boxGeometry args={[1.4, 1.4, 0.035]} />
          <meshStandardMaterial color="#b99a69" metalness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

function ArtifactModel({ data }: { data: ExhibitData }) {
  const c = data.color;

  return (
    <group position={[0, 1.55, 0]}>
      {data.type === 0 && (
        <>
          <mesh castShadow>
            <cylinderGeometry args={[0.45, 0.52, 0.55, 32]} />
            <meshStandardMaterial color={c} metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.08, 32]} />
            <meshStandardMaterial color="#c49a55" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <torusGeometry args={[0.3, 0.025, 8, 32]} />
            <meshStandardMaterial color="#574021" />
          </mesh>
        </>
      )}

      {data.type === 1 && (
        <>
          <mesh position={[0, 0.35, 0]} castShadow>
            <sphereGeometry args={[0.25, 20, 20]} />
            <meshStandardMaterial color={c} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.15, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 0.65, 16]} />
            <meshStandardMaterial color={c} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <boxGeometry args={[0.65, 0.15, 0.4]} />
            <meshStandardMaterial color={c} />
          </mesh>
        </>
      )}

      {data.type === 2 && (
        <>
          <mesh position={[0, 0.1, 0]} castShadow>
            <sphereGeometry args={[0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={c} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.08, 0.2]}>
            <boxGeometry args={[0.7, 0.08, 0.4]} />
            <meshStandardMaterial color={c} />
          </mesh>
        </>
      )}

      {data.type === 3 && (
        <>
          <mesh rotation={[0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.9, 0.06, 0.95]} />
            <meshStandardMaterial color={c} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.7, 0.01, 0.7]} />
            <meshStandardMaterial color="#756342" />
          </mesh>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} position={[x, 0.06, 0]} rotation={[0, 0, -0.3]}>
              <boxGeometry args={[0.025, 0.01, 0.6]} />
              <meshStandardMaterial color="#6b3e2b" />
            </mesh>
          ))}
        </>
      )}

      {data.type === 4 && (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <boxGeometry args={[0.12, 0.75, 0.12]} />
            <meshStandardMaterial color={c} metalness={0.4} />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <boxGeometry args={[0.25, 0.18, 0.2]} />
            <meshStandardMaterial color="#493927" />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.25, 12]} />
            <meshStandardMaterial color="#3b352b" />
          </mesh>
        </group>
      )}

      {data.type === 5 && (
        <>
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.45, 0.4]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.08, 16]} />
            <meshStandardMaterial color="#252923" />
          </mesh>
          <mesh position={[0.25, 0, 0.22]}>
            <boxGeometry args={[0.12, 0.12, 0.04]} />
            <meshStandardMaterial color="#c49a55" />
          </mesh>
        </>
      )}

      {data.type === 6 && (
        <>
          <mesh castShadow>
            <boxGeometry args={[0.75, 0.48, 0.6]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.25, 0.31]}>
            <boxGeometry args={[0.2, 0.12, 0.025]} />
            <meshStandardMaterial color="#bda06b" metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.02, 0.31]}>
            <boxGeometry args={[0.5, 0.025, 0.025]} />
            <meshStandardMaterial color="#39352d" />
          </mesh>
        </>
      )}

      {data.type === 7 && (
        <>
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.12, 24]} />
            <meshStandardMaterial color={c} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#e2c47a" metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <boxGeometry args={[0.3, 0.35, 0.06]} />
            <meshStandardMaterial color="#8a332b" />
          </mesh>
        </>
      )}

      {data.type === 8 && (
        <>
          <mesh rotation={[0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.65, 0.12, 0.85]} />
            <meshStandardMaterial color="#704c2c" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.58, 0.015, 0.7]} />
            <meshStandardMaterial color="#d7c49b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.02, 0.01, 0.5]} />
            <meshStandardMaterial color="#73583c" />
          </mesh>
        </>
      )}

      {data.type === 9 && (
        <>
          <mesh castShadow>
            <boxGeometry args={[0.9, 0.35, 0.65]} />
            <meshStandardMaterial color={c} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[0.5, 0.3, 0.45]} />
            <meshStandardMaterial color="#657451" roughness={0.75} />
          </mesh>
          {[-0.3, 0.3].map((x) => (
            <mesh key={x} position={[x, -0.22, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.12, 24]} />
              <meshStandardMaterial color="#292c27" roughness={0.9} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

function ExhibitCard({
  data,
  position,
}: {
  data: ExhibitData;
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      <Pedestal position={[0, 0, 0]} />
      <ArtifactModel data={data} />

      <Text
        position={[0, 0.1, 0.82]}
        fontSize={0.12}
        color="#f1d99c"
        anchorX="center"
        maxWidth={1.3}
        textAlign="center"
      >
        {data.name}
      </Text>
    </group>
  );
}



function getFrenchPosition(index: number): [number, number, number] {
  const positions: [number, number, number][] = [
    [-22, 0, -15],
    [-17, 0, -15],
    [-7, 0, -15],
    [-2, 0, -15],

    [-23, 0, -10],
    [-23, 0, -3],
    [-23, 0, 4],

    [-22, 0, 15],
    [-17, 0, 15],
    [-8, 0, 10],
  ];

  return positions[index];
}

function getAmericanPosition(index: number): [number, number, number] {
  const positions: [number, number, number][] = [
    [2, 0, -15],
    [7, 0, -15],
    [17, 0, -15],
    [22, 0, -15],

    [23, 0, -10],
    [23, 0, -3],
    [23, 0, 4],

    [8, 0, 10],
    [17, 0, 15],
    [22, 0, 15],
  ];

  return positions[index];
}


export function DemoExhibits() {
  return (
    <group>
      {frenchExhibits.map((data, index) => (
        <ExhibitCard
          key={`french-${index}`}
          data={data}
          position={getFrenchPosition(index)}
        />
      ))}

      {americanExhibits.map((data, index) => (
        <ExhibitCard
          key={`american-${index}`}
          data={data}
          position={getAmericanPosition(index)}
        />
      ))}
    </group>
  );
}

