/**
 * EnterpriseDataTable — dense operational table for ERP surfaces.
 *
 * Product boundary: ERP-only. The consumer app keeps card lists; this
 * primitive exists because operators scan dozens of rows, not admire cards.
 *
 * - Horizontally scrollable so wide column sets stay usable on laptop widths.
 * - Theme-aware via the same `colors` object screens already consume.
 * - Pair with `useEnterpriseLayout`/screen breakpoints: render tables on
 *   desktop/tablet, keep card lists on compact widths.
 */

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';

export interface DataTableColors {
  text: string;
  textMute: string;
  border: string;
  card: string;
}

export interface DataTableColumn<TRow> {
  key: string;
  header: string;
  /** Fixed width in px. Omit to share remaining space equally. */
  width?: number;
  align?: 'left' | 'right' | 'center';
  render: (row: TRow) => React.ReactNode;
}

interface EnterpriseDataTableProps<TRow> {
  columns: DataTableColumn<TRow>[];
  rows: TRow[];
  rowKey: (row: TRow) => string;
  colors: DataTableColors;
  emptyMessage?: string;
  /** Called when a row is tapped; omit for read-only tables. */
  onRowPress?: (row: TRow) => void;
}

const CELL_PADDING_V = 9;
const CELL_PADDING_H = 12;

function alignStyle(align: DataTableColumn<unknown>['align']): ViewStyle {
  if (align === 'right') return { alignItems: 'flex-end' };
  if (align === 'center') return { alignItems: 'center' };
  return {};
}

export function EnterpriseDataTable<TRow>({
  columns,
  rows,
  rowKey,
  colors,
  emptyMessage = 'No records',
  onRowPress,
}: EnterpriseDataTableProps<TRow>) {
  const flexibleCount = columns.filter((c) => c.width === undefined).length;

  const cellStyle = (align: DataTableColumn<TRow>['align']) => [styles.cell, alignStyle(align)];

  return (
    <View style={[styles.table, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {/* Header */}
          <View
            style={[
              styles.row,
              styles.headerRow,
              { borderBottomColor: colors.border, backgroundColor: colors.card },
            ]}
          >
            {columns.map((col) => (
              <View
                key={col.key}
                style={[
                  styles.cell,
                  col.width !== undefined && { width: col.width },
                  col.width === undefined && flexibleCount > 0 && { flex: 1 },
                  alignStyle(col.align),
                ]}
              >
                <Text style={[styles.headerText, { color: colors.textMute }]} numberOfLines={1}>
                  {col.header.toUpperCase()}
                </Text>
              </View>
            ))}
          </View>

          {/* Rows */}
          {rows.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={[styles.emptyText, { color: colors.textMute }]}>{emptyMessage}</Text>
            </View>
          ) : (
            rows.map((row, rowIndex) => {
              const content = columns.map((col) => (
                <View
                  key={col.key}
                  style={[
                    ...cellStyle(col.align),
                    col.width !== undefined && { width: col.width },
                    col.width === undefined && flexibleCount > 0 && { flex: 1 },
                  ]}
                >
                  {col.render(row)}
                </View>
              ));

              const isLast = rowIndex === rows.length - 1;
              const rowNode = (
                <View
                  style={[
                    styles.row,
                    !isLast && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  {content}
                </View>
              );

              if (!onRowPress) return <View key={rowKey(row)}>{rowNode}</View>;
              return (
                <TouchableOpacity
                  key={rowKey(row)}
                  onPress={() => onRowPress(row)}
                  activeOpacity={0.7}
                >
                  {rowNode}
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minWidth: '100%',
  },
  headerRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cell: {
    paddingVertical: CELL_PADDING_V,
    paddingHorizontal: CELL_PADDING_H,
    justifyContent: 'center',
  },
  headerText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  emptyWrap: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
  },
});
