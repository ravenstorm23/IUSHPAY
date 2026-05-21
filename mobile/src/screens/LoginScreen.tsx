// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { login, getWallet } from '../api/authApi';
import { useSessionStore } from '../store/useSessionStore';
import { colors, spacing, radius, fontSize } from '../theme';
import Ionicons from '@expo/vector-icons/Ionicons';

interface Props {
  onLoginSuccess: () => void;
  onNavigateToRegister: () => void;
}

export default function LoginScreen({ onLoginSuccess, onNavigateToRegister }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotVisible, setForgotVisible] = useState(false);
  const [error, setError] = useState('');
  const { setSession, setBalance } = useSessionStore();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Ingresa tu email y contraseña');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await login(email, password);
      setSession(data.userId, data.fullName, data.email, data.token, data.role);

      // Obtener saldo - si falla no bloqueamos el login
      try {
        const wallet = await getWallet(data.userId);
        setBalance(wallet.balance);
      } catch (walletErr) {
        console.log('Wallet error:', walletErr);
        setBalance(0);
      }

      onLoginSuccess();
    } catch (err: any) {
      console.log('Error completo:', JSON.stringify(err?.response?.data));
      if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error') {
        setError('El servidor esta iniciando. Espera unos segundos e intenta de nuevo.');
      } else {
        setError('Credenciales incorrectas. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        {/* Header morado */}
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>P</Text>
          </View>
          <Text style={styles.appName}>IUSHPay</Text>
          <Text style={styles.appSub}>CAMPUS ACCESS</Text>
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email institucional"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="off"
          />

          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              placeholder="Contraseña"
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          </View>

          {error !== '' && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#FFF" />
              : <Text style={styles.buttonText}>INICIAR SESION  →</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setForgotVisible(true)}>
            <Text style={styles.forgotText}>Olvide mi ID</Text>
          </TouchableOpacity>

          {forgotVisible && (
            <Text style={styles.forgotMessage}>
              Contacta al administrador del sistema para recuperar tu acceso.
            </Text>
          )}
          <TouchableOpacity onPress={onNavigateToRegister}>
            <Text style={[styles.forgotText, { marginTop: spacing.sm }]}>
              No tengo cuenta → Registrarme
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgDark,
  },
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: colors.bgDark,
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: radius.lg,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '900',
  },
  appName: {
    color: '#FFFFFF',
    fontSize: fontSize.xxl,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 2,
  },
  appSub: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    letterSpacing: 3,
    fontWeight: '600',
  },
  form: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: spacing.xl,
    paddingTop: spacing.xxl,
    gap: spacing.md,
    width: '100%',
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.bgCardBorder,
    borderRadius: radius.full,
    padding: spacing.md,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    backgroundColor: colors.bgDark,
    fontFamily: 'Poppins_400Regular',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.purple,
    borderRadius: radius.full,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: fontSize.md,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 1,
  },
  forgotText: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontFamily: 'Poppins_400Regular',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.bgCardBorder,
    borderRadius: radius.full,
    backgroundColor: colors.bgDark,
    paddingHorizontal: spacing.lg,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
    width: '100%',
  },
  inputFlex: {
    flex: 1,
    padding: spacing.md,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    fontFamily: 'Poppins_400Regular',
    minWidth: 0,
  },
  eyeBtn: {
    padding: spacing.sm,
  },
  eyeText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  forgotMessage: {
    color: colors.warning,
    fontSize: fontSize.xs,
    textAlign: 'center',
    fontFamily: 'Poppins_400Regular',
  },
});