import { Tag } from 'antd';
import { healthColor, healthLabel, type Health } from '../format/format';

export function HealthTag({ health, text }: { health: Health; text?: string }) {
  return <Tag color={healthColor[health]}>{text ?? healthLabel[health]}</Tag>;
}
