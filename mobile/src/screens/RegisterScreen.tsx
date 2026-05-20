import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSessionStore } from '../store/useSessionStore';
import { colors, spacing, fontSize, radius } from '../theme';
import { login } from '../api/authApi';
import axios from 'axios';

interface Props {
    onRegisterSuccess: () => void;
    onBack: () => void;
}

export default function RegisterScreen({ onRegisterSuccess, onBack }: Props) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [institutionalCode, setInstitutionalCode] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const { setSession, setBalance } = useSessionStore();

    const handleRegister = async () => {
        if (!fullName || !email || !institutionalCode || !password || !confirmPassword) {
            setError('Todos los campos son obligatorios');
            return;
        }
        if (password !== confirmPassword) {
            setError('Las contrasenas no coinciden');
            return;
        }
        setLoading(true);
        setError('');
        try {
            for (let attempt = 1; attempt <= 3; attempt++) {
                try {
                    await axios.post('https://iushpay.onrender.com/api/auth/register', {
                        institutionalCode,
                        fullName,
                        email,
                        password,
                    }, { timeout: 15000 });
                    break;
                } catch (regErr: any) {
                    const status = regErr?.response?.status;
                    if (status === 400 || status === 409) throw regErr;
                    if (attempt < 3) await new Promise(r => setTimeout(r, 2000));
                    else throw regErr;
                }
            }

            // Registro exitoso — limpiar campos y mostrar mensaje
            setSuccess(true);
            setFullName('');
            setEmail('');
            setInstitutionalCode('');
            setPassword('');
            setConfirmPassword('');

            // Navegar al login después de 2 segundos
            setTimeout(() => {
                onBack();
            }, 2000);

        } catch (err: any) {
            const status = err?.response?.status;
            const msg = err?.response?.data?.message ?? err?.response?.data ?? '';
            if (err?.message === 'Network Error' || err?.code === 'ERR_NETWORK') {
                setError('El servidor esta iniciando. Espera unos segundos e intenta de nuevo.');
            } else if (status === 400 || status === 409 || String(msg).toLowerCase().includes('exist')) {
                setError('Ya existe una cuenta con ese email.');
            } else if (msg) {
                setError(String(msg));
            } else {
                setError('Error al registrarse. Intenta de nuevo.');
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
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <View style={styles.logo}>
                            <Text style={styles.logoText}>P</Text>
                        </View>
                        <Text style={styles.appName}>IUSHPAY</Text>
                        <Text style={styles.appSub}>CAMPUS ACCESS</Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.formTitle}>Crear cuenta</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Nombre completo"
                            placeholderTextColor={colors.textMuted}
                            value={fullName}
                            onChangeText={setFullName}
                            autoCapitalize="words"
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Codigo institucional"
                            placeholderTextColor={colors.textMuted}
                            value={institutionalCode}
                            onChangeText={setInstitutionalCode}
                            autoCapitalize="none"
                        />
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
                            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
                                <Text style={styles.eyeText}>{showPassword ? 'OCULTAR' : 'VER'}</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputRow}>
                            <TextInput
                                style={styles.inputFlex}
                                placeholder="Confirmar contraseña"
                                placeholderTextColor={colors.textMuted}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPassword}
                            />
                            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                <Text style={styles.eyeText}>{showConfirmPassword ? 'OCULTAR' : 'VER'}</Text>
                            </TouchableOpacity>
                        </View>

                        {error !== '' && (
                            <Text style={styles.errorText}>{error}</Text>
                        )}

                        {success && (
                            <Text style={styles.successText}>Usuario creado exitosamente</Text>
                        )}

                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            {loading
                                ? <ActivityIndicator color="#FFF" />
                                : <Text style={styles.buttonText}>CREAR CUENTA</Text>
                            }
                        </TouchableOpacity>

                        <TouchableOpacity onPress={onBack}>
                            <Text style={styles.backText}>Ya tengo cuenta → Iniciar sesion</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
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
    scrollContent: {
        flexGrow: 1,
    },
    header: {
        backgroundColor: colors.bgDark,
        alignItems: 'center',
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        gap: spacing.sm,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: radius.lg,
        backgroundColor: colors.primary,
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
        fontWeight: '900',
        letterSpacing: 4,
    },
    appSub: {
        color: colors.textSecondary,
        fontSize: fontSize.sm,
        letterSpacing: 3,
        fontWeight: '600',
    },
    form: {
        flexGrow: 1,
        backgroundColor: colors.bgCard,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: spacing.xl,
        paddingTop: spacing.xl,
        paddingBottom: spacing.xxl,
        gap: spacing.md,
    },
    formTitle: {
        color: colors.textPrimary,
        fontSize: fontSize.xl,
        fontWeight: '700',
        marginBottom: spacing.sm,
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
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: colors.bgCardBorder,
        borderRadius: radius.full,
        backgroundColor: colors.bgDark,
        paddingHorizontal: spacing.lg,
    },
    inputFlex: {
        flex: 1,
        padding: spacing.md,
        fontSize: fontSize.md,
        color: colors.textPrimary,
    },
    eyeBtn: {
        padding: spacing.sm,
    },
    eyeText: {
        fontSize: fontSize.xs,
        color: colors.textSecondary,
        fontWeight: '700',
    },
    errorText: {
        color: colors.error,
        fontSize: fontSize.sm,
        textAlign: 'center',
    },
    successText: {
        color: colors.success,
        fontSize: fontSize.sm,
        textAlign: 'center',
        fontWeight: '700',
    },
    button: {
        backgroundColor: colors.primary,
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
        fontWeight: '700',
        letterSpacing: 1,
    },
    backText: {
        color: colors.primaryLight,
        fontSize: fontSize.sm,
        textAlign: 'center',
        marginTop: spacing.sm,
    },
});