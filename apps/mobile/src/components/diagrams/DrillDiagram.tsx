import type { Diagram } from '@snooker365/shared';
import { CameraPicture } from './CameraPicture.tsx';
import { StancePicture } from './StancePicture.tsx';
import { TableDiagram } from './TableDiagram.tsx';

export function DrillDiagram({ diagram }: { diagram: Diagram }) {
  switch (diagram.kind) {
    case 'table':
      return <TableDiagram diagram={diagram} />;
    case 'stance':
      return <StancePicture description={diagram.description} />;
    case 'camera':
      return <CameraPicture description={diagram.description} />;
  }
}
