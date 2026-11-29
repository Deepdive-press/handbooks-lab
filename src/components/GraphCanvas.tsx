import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface GNode { id: string; type: string; label: string; summary?: string; book?: string; chapter?: number; difficulty?: string; audience?: string; sourceUrls?: string[]; x?: number; y?: number; }
export interface GLink { source: string | GNode; target: string | GNode; relation: string }

export const TYPE_COLOR: Record<string, string> = {
  book: '#5a67c2', chapter: '#7d76cf', knowledge: '#9aa1ae',
  concept: '#d9a441', person: '#c0504d', company: '#e07b39',
  policy: '#4e9a5f', tool: '#3a9bb5',
};
export const TYPE_NAME: Record<string, string> = {
  book: '书', chapter: '章节', knowledge: '知识点', concept: '概念',
  person: '人物', company: '公司', policy: '政策', tool: '工具',
};

export default function GraphCanvas({
  nodes, links, onSelect, focusId,
}: {
  nodes: GNode[]; links: GLink[];
  onSelect: (n: GNode | null) => void;
  focusId: string | null;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || !wrapRef.current) return;
    const width = wrapRef.current.clientWidth, height = wrapRef.current.clientHeight;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g');
    svg.call(d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 4]).on('zoom', (e) => g.attr('transform', e.transform)) as never);

    const sim = d3.forceSimulation(nodes as never[])
      .force('link', d3.forceLink(links as never[]).id((d) => (d as GNode).id).distance(60).strength(0.35))
      .force('charge', d3.forceManyBody().strength(-180))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius((d) => (d as GNode).type === 'book' ? 22 : (d as GNode).type === 'chapter' ? 12 : 8));

    const link = g.append('g')
      .selectAll('line').data(links).join('line')
      .attr('stroke', '#d8dae5').attr('stroke-width', 1).attr('stroke-opacity', 0.6);

    const node = g.append('g')
      .selectAll('g').data(nodes).join('g')
      .attr('cursor', 'pointer')
      .on('click', (e, d) => { onSelect((d as unknown as GNode)); e.stopPropagation(); });

    node.append('circle')
      .attr('r', (d) => (d as GNode).type === 'book' ? 20 : (d as GNode).type === 'chapter' ? 11 : (d as GNode).type === 'knowledge' ? 7 : 8)
      .attr('fill', (d) => TYPE_COLOR[(d as GNode).type] ?? '#999')
      .attr('stroke', '#fff').attr('stroke-width', 1.5);

    node.append('text')
      .text((d) => (d as GNode).label.slice(0, 10))
      .attr('font-size', (d) => (d as GNode).type === 'book' || (d as GNode).type === 'chapter' ? 11 : 9)
      .attr('fill', '#444')
      .attr('dy', (d) => ((d as GNode).type === 'book' ? 30 : (d as GNode).type === 'chapter' ? 20 : 16))
      .attr('text-anchor', 'middle');

    node.append('title').text((d) => `${TYPE_NAME[(d as GNode).type] ?? d.type}：${(d as GNode).label}`);

    svg.on('click', () => onSelect(null));

    sim.on('tick', () => {
      link.attr('x1', (d) => (d.source as GNode).x ?? 0).attr('y1', (d) => (d.source as GNode).y ?? 0)
        .attr('x2', (d) => (d.target as GNode).x ?? 0).attr('y2', (d) => (d.target as GNode).y ?? 0);
      node.attr('transform', (d) => `translate(${(d as GNode).x ?? 0},${(d as GNode).y ?? 0})`);
    });

    // 搜索聚焦：放大并居中目标节点
    if (focusId) {
      const t = nodes.find((n) => n.id === focusId);
      if (t) {
        node.filter((d) => (d as GNode).id === focusId).select('circle')
          .attr('stroke', '#d9a441').attr('stroke-width', 3);
        const k = 1.6;
        svg.transition().duration(600).call(
          d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 4]).on('zoom', (e) => g.attr('transform', e.transform)).transform as never,
          d3.zoomIdentity.translate(width / 2 - (t.x ?? 0) * k, height / 2 - (t.y ?? 0) * k).scale(k),
        );
      }
    }

    return () => { sim.stop(); };
  }, [nodes, links, focusId, onSelect]);

  return (
    <div ref={wrapRef} className="w-full h-full">
      <svg ref={ref} className="w-full h-full" />
    </div>
  );
}
