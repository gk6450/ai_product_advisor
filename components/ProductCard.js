import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

function formatNumber(n) {
  if (n === null || n === undefined) return '-';
  return Number(n).toLocaleString();
}

export default function ProductCard({ product }) {
  if (!product) return null;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.price}>₹{formatNumber(product.price)}</Text>
      </View>

      {product.brand ? <Text style={styles.brand}>{product.brand}</Text> : null}

      <Text style={styles.desc} numberOfLines={3}>
        {product.description || 'No description available.'}
      </Text>

      {product.category ? (
        <View style={styles.metaRow}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{product.category}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    minWidth: 0
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
    flex: 1,
    marginRight: 8,
    minWidth: 0
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a'
  },
  brand: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4
  },
  desc: {
    marginTop: 8,
    color: '#374151',
    fontSize: 13,
    lineHeight: 18
  },
  metaRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center'
  },
  categoryPill: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10
  },
  categoryText: {
    color: '#312e81',
    fontSize: 12,
    fontWeight: '600'
  }
});
