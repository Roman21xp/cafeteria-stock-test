import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { Category, StockItem } from "@/lib/db/schema";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FAF6F0",
    color: "#3B2A20",
    padding: 32,
    fontSize: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: "#8B5E3C",
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: 700,
    marginTop: 16,
    marginBottom: 6,
    color: "#8B5E3C",
  },
  table: {
    borderWidth: 1,
    borderColor: "#E4D9CC",
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#E4D9CC",
  },
  row: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#E4D9CC",
  },
  lowStockRow: {
    backgroundColor: "#FBEAE3",
  },
  cell: {
    padding: 6,
  },
  cellName: { flexBasis: "40%" },
  cellQty: { flexBasis: "20%" },
  cellUnit: { flexBasis: "20%" },
  cellChecked: { flexBasis: "20%" },
  headerText: {
    fontWeight: 700,
  },
  lowStockText: {
    color: "#D9734E",
    fontWeight: 700,
  },
  empty: {
    fontSize: 10,
    color: "#8B5E3C",
  },
});

interface ReportDocumentProps {
  categories: Category[];
  items: StockItem[];
  generatedAt: Date;
}

export function ReportDocument({
  categories,
  items,
  generatedAt,
}: ReportDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Stock Cafetería</Text>
        <Text style={styles.subtitle}>
          Generado el {generatedAt.toLocaleString("es-AR")}
        </Text>
        {categories.map((category) => {
          const categoryItems = items.filter(
            (item) => item.categoryId === category.id
          );
          return (
            <View key={category.id} wrap={false}>
              <Text style={styles.categoryTitle}>{category.name}</Text>
              {categoryItems.length === 0 ? (
                <Text style={styles.empty}>Sin items.</Text>
              ) : (
                <View style={styles.table}>
                  <View style={styles.headerRow}>
                    <Text style={[styles.cell, styles.cellName, styles.headerText]}>
                      Item
                    </Text>
                    <Text style={[styles.cell, styles.cellQty, styles.headerText]}>
                      Cantidad
                    </Text>
                    <Text style={[styles.cell, styles.cellUnit, styles.headerText]}>
                      Unidad
                    </Text>
                    <Text
                      style={[styles.cell, styles.cellChecked, styles.headerText]}
                    >
                      Revisado
                    </Text>
                  </View>
                  {categoryItems.map((item) => {
                    const isLowStock = item.quantity < item.minThreshold;
                    return (
                      <View
                        key={item.id}
                        style={[styles.row, ...(isLowStock ? [styles.lowStockRow] : [])]}
                      >
                        <Text
                          style={[
                            styles.cell,
                            styles.cellName,
                            ...(isLowStock ? [styles.lowStockText] : []),
                          ]}
                        >
                          {item.name}
                        </Text>
                        <Text
                          style={[
                            styles.cell,
                            styles.cellQty,
                            ...(isLowStock ? [styles.lowStockText] : []),
                          ]}
                        >
                          {item.quantity}
                        </Text>
                        <Text style={[styles.cell, styles.cellUnit]}>
                          {item.unitLabel}
                        </Text>
                        <Text style={[styles.cell, styles.cellChecked]}>
                          {item.checked ? "Si" : "No"}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}
