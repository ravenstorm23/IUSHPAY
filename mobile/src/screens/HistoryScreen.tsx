import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { getHistory } from '../api/authApi';
import { colors, spacing, fontSize, radius } from '../theme';

interface Props {
  onBack: () => void;
}

type FilterType = 'ALL' | 'PARKING' | 'TOP-UPS';

type Transaction = {
  id: string;
  amount: number;
  type: string;
  status: string;
  date: string;
};

export default function HistoryScreen({ onBack }: Props) {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      setTransactions(data);
    } catch (err) {
      console.log('History error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = transactions.filter(t => {
    if (filter === 'ALL') return true;
    if (filter === 'TOP-UPS') return t.type === 'Credit';
    if (filter === 'PARKING') return t.type === 'Debit';
    return true;
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatAmount = (amount: number, type: string) => {
    const formatted = amount.toLocaleString('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    });
    return type === 'Credit' ? `+${formatted}` : `-${formatted}`;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Historial</Text>
      </View>

      {/* Filtros */}
      <View style={styles.filters}>
        {(['ALL', 'PARKING', 'TOP-UPS'] as FilterType[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando historial...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 80 }]}
          showsVerticalScrollIndicator={false}
        >
          {filtered.length === 0 ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>No hay transacciones</Text>
            </View>
          ) : (
            <View style={styles.groupCard}>
              {filtered.map((t, index) => (
                <View key={t.id}>
                  {index > 0 && <View style={styles.divider} />}
                  <View style={styles.transactionRow}>
                    <View style={[
                      styles.transactionIcon,
                      t.type === 'Credit' ? styles.iconTopUp : styles.iconParking
                    ]}>
                      <Text style={styles.transactionIconText}>
                        {t.type === 'Credit' ? '+' : 'P'}
                      </Text>
                    </View>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionTitle}>
                        {t.type === 'Credit' ? 'Recarga Billetera' : 'Cobro Parqueadero'}
                      </Text>
                      <Text style={styles.transactionSub}>{t.status}</Text>
                      <Text style={styles.transactionDate}>{formatDate(t.date)}</Text>
                    </View>
                    <Text style={[
                      styles.transactionAmount,
                      t.type === 'Credit' ? styles.amountPositive : styles.amountNegative
                    ]}>
                      {formatAmount(t.amount, t.type)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgDark,
  },
  header: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  backBtn: {
    alignSelf: 'flex-start',
  },
  backText: {
    color: '#9CA3AF',
    fontSize: fontSize.md,
    fontFamily: 'Poppins_600SemiBold',
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontFamily: 'Poppins_900Black',
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterBtn: {
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
    borderRadius: radius.full,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  filterBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 1,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  scroll: {
    padding: spacing.lg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontFamily: 'Poppins_400Regular',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
    fontFamily: 'Poppins_400Regular',
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: spacing.md,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconParking: {
    backgroundColor: '#EDE9FE',
  },
  iconTopUp: {
    backgroundColor: '#D1FAE5',
  },
  transactionIconText: {
    fontSize: fontSize.md,
    fontFamily: 'Poppins_700Bold',
    color: colors.primary,
  },
  transactionInfo: {
    flex: 1,
    gap: 2,
  },
  transactionTitle: {
    fontSize: fontSize.sm,
    fontFamily: 'Poppins_700Bold',
    color: '#111827',
  },
  transactionSub: {
    fontSize: fontSize.xs,
    color: '#6B7280',
    fontFamily: 'Poppins_400Regular',
  },
  transactionDate: {
    fontSize: fontSize.xs,
    color: '#9CA3AF',
    fontFamily: 'Poppins_400Regular',
  },
  transactionAmount: {
    fontSize: fontSize.sm,
    fontFamily: 'Poppins_700Bold',
  },
  amountPositive: {
    color: colors.success,
  },
  amountNegative: {
    color: colors.error,
  },
});