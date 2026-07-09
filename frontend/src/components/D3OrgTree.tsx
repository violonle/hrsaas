import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Department } from '../types';
import { ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

interface D3OrgTreeProps {
  departments: Department[];
  selectedDeptId: string | null;
  onSelectDept: (id: string) => void;
  darkMode: boolean;
}

export default function D3OrgTree({
  departments,
  selectedDeptId,
  onSelectDept,
  darkMode,
}: D3OrgTreeProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomBehaviorRef = useRef<any>(null);

  useEffect(() => {
    if (!svgRef.current || !departments.length) return;

    // 1. Build a robust hierarchy to prevent crashes
    // Map items to nodes with parent IDs verified (orphans connected to first root or set to root)
    const validIds = new Set(departments.map(d => d.id));
    const nodesData = departments.map(d => ({
      ...d,
      parentId: d.parentId && validIds.has(d.parentId) ? d.parentId : undefined,
    }));

    // Find roots
    const roots = nodesData.filter(d => !d.parentId);
    if (roots.length === 0 && nodesData.length > 0) {
      // If there are cycles and no root, pick the first one and force it as root
      nodesData[0].parentId = undefined;
    }

    let rootNode: d3.HierarchyNode<any>;

    // Handle multiple roots by creating a virtual root node
    const finalRoots = nodesData.filter(d => !d.parentId);
    if (finalRoots.length > 1) {
      const virtualRoot = {
        id: 'virtual-root',
        name: '公司集团总部',
        managerName: '决策委员会',
        employeeCount: departments.reduce((sum, d) => sum + d.employeeCount, 0),
        status: 'active',
        parentId: undefined,
      };

      const adjustedNodes = [
        virtualRoot,
        ...nodesData.map(d => (!d.parentId ? { ...d, parentId: 'virtual-root' } : d)),
      ];

      rootNode = d3.stratify<any>()
        .id(d => d.id)
        .parentId(d => d.parentId)
        (adjustedNodes);
    } else {
      rootNode = d3.stratify<any>()
        .id(d => d.id)
        .parentId(d => d.parentId)
        (nodesData);
    }

    // Set SVG viewport dimensions
    const width = containerRef.current?.clientWidth || 700;
    const height = 400;

    // Clear previous elements
    const svgElement = d3.select(svgRef.current);
    svgElement.selectAll('*').remove();

    // Create main drawing group
    const g = svgElement.append('g').attr('class', 'tree-content');

    // Setup zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.3, 2.5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    zoomBehaviorRef.current = zoom;
    svgElement.call(zoom as any);

    // D3 Tree Layout configuration
    const treeLayout = d3.tree()
      .size([height - 80, width - 260]) // height, width bounds for horizontal layout
      .nodeSize([84, 190]); // spacing between nodes [vertical, horizontal]

    // Compute node coordinates
    const treeRoot = treeLayout(rootNode) as d3.HierarchyPointNode<any>;

    // Shift tree layout center
    const initialTransform = d3.zoomIdentity.translate(80, height / 2);
    svgElement.call(zoom.transform as any, initialTransform);

    // Colors & theme configurations
    const cardBgColor = darkMode ? '#18181b' : '#ffffff';
    const cardBorderColor = darkMode ? '#27272a' : '#f1f5f9';
    const textPrimaryColor = darkMode ? '#f4f4f5' : '#0f172a';
    const textSecondaryColor = darkMode ? '#a1a1aa' : '#64748b';
    const strokeColor = darkMode ? '#3f3f46' : '#e2e8f0';
    const primaryAccent = darkMode ? '#f97316' : '#002FA7';
    const hoverBg = darkMode ? '#27272a' : '#f8fafc';

    // Draw lines/links using curved horizontal bezier paths
    const linkGenerator = d3.linkHorizontal<any, any>()
      .x(d => d.y)
      .y(d => d.x);

    g.append('g')
      .attr('fill', 'none')
      .attr('stroke-width', 2)
      .selectAll('path')
      .data(treeRoot.links())
      .join('path')
      .attr('d', linkGenerator as any)
      .attr('stroke', d => {
        // Highlight link if child is selected
        const isChildSelected = d.target.data.id === selectedDeptId;
        return isChildSelected ? primaryAccent : strokeColor;
      })
      .attr('stroke-opacity', d => (d.target.data.id === selectedDeptId ? 0.9 : 0.65))
      .attr('class', 'transition-all duration-300');

    // Create groups for each node card
    const nodeGroups = g.append('g')
      .selectAll('g')
      .data(treeRoot.descendants())
      .join('g')
      .attr('transform', d => `translate(${d.y},${d.x})`)
      .attr('class', 'node-group cursor-pointer');

    const cardW = 160;
    const cardH = 58;

    // Background Card Rectangle
    nodeGroups.append('rect')
      .attr('x', -cardW / 2)
      .attr('y', -cardH / 2)
      .attr('width', cardW)
      .attr('height', cardH)
      .attr('rx', 12)
      .attr('ry', 12)
      .attr('fill', cardBgColor)
      .attr('stroke', d => (d.data.id === selectedDeptId ? primaryAccent : cardBorderColor))
      .attr('stroke-width', d => (d.data.id === selectedDeptId ? 2.5 : 1.5))
      .attr('class', 'transition-all duration-300')
      .style('filter', d => d.data.id === selectedDeptId 
        ? (darkMode ? 'drop-shadow(0 0 8px rgba(249,115,22,0.25))' : 'drop-shadow(0 4px 10px rgba(0,47,167,0.15))')
        : 'drop-shadow(0 2px 4px rgba(0,0,0,0.02))'
      )
      .on('mouseover', function() {
        d3.select(this).attr('fill', hoverBg);
      })
      .on('mouseout', function() {
        d3.select(this).attr('fill', cardBgColor);
      });

    // Decorative colored left border bar inside node card
    nodeGroups.append('rect')
      .attr('x', -cardW / 2 + 1)
      .attr('y', -cardH / 2 + 6)
      .attr('width', 4)
      .attr('height', cardH - 12)
      .attr('rx', 2)
      .attr('fill', d => {
        if (d.data.id === selectedDeptId) return primaryAccent;
        if (d.data.status === 'inactive') return '#a1a1aa';
        return d.depth === 0 ? '#10b981' : d.depth === 1 ? '#3b82f6' : '#8b5cf6';
      });

    // Title / Department Name text
    nodeGroups.append('text')
      .attr('x', -cardW / 2 + 12)
      .attr('y', -8)
      .attr('font-size', '11px')
      .attr('font-weight', '700')
      .attr('fill', textPrimaryColor)
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .text(d => {
        const text = d.data.name || '';
        return text.length > 11 ? text.slice(0, 10) + '...' : text;
      });

    // Manager info text
    nodeGroups.append('text')
      .attr('x', -cardW / 2 + 12)
      .attr('y', 8)
      .attr('font-size', '9px')
      .attr('fill', textSecondaryColor)
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .text(d => `主管: ${d.data.managerName || '待指派'}`);

    // Personnel headcount label
    nodeGroups.append('text')
      .attr('x', -cardW / 2 + 12)
      .attr('y', 20)
      .attr('font-size', '9px')
      .attr('font-weight', '500')
      .attr('fill', primaryAccent)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text(d => `在职: ${d.data.employeeCount || 0}人`);

    // Click behavior to trigger parent selection callback
    nodeGroups.on('click', (event, d) => {
      // Prevent selecting virtual root as a real department
      if (d.data.id === 'virtual-root') return;
      onSelectDept(d.data.id);
    });

  }, [departments, selectedDeptId, darkMode]);

  // View control handlers
  const handleZoomIn = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 1.25);
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 0.8);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const height = 400;
    const initialTransform = d3.zoomIdentity.translate(80, height / 2);
    d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.transform, initialTransform);
  };

  return (
    <div ref={containerRef} className="relative w-full border dark:border-zinc-800 rounded-xl overflow-hidden bg-slate-50/40 dark:bg-zinc-950/20">
      {/* Interactive Controls Overlay */}
      <div className="absolute bottom-4 right-4 flex gap-1.5 z-10">
        <button
          onClick={handleZoomIn}
          title="放大"
          className="p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 cursor-pointer transition-all"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          title="缩小"
          className="p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 cursor-pointer transition-all"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetZoom}
          title="重置视图"
          className="p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 cursor-pointer transition-all"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* SVG Container */}
      <svg
        ref={svgRef}
        className="w-full h-[400px] block cursor-grab active:cursor-grabbing focus:outline-none"
      />
    </div>
  );
}
