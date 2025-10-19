import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { Upload, FileText, X, CheckCircle, Clock, AlertCircle } from 'lucide-react-native';
import {
  useFonts,
  InstrumentSans_500Medium,
} from '@expo-google-fonts/instrument-sans';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useTheme } from '../../utils/theme';
import { useUpload } from '../../utils/useUpload';

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [reportTitle, setReportTitle] = useState('');
  const [reportType, setReportType] = useState('');
  const [specialty, setSpecialty] = useState('');
  
  const userId = 'demo-user-001';
  const upload = useUpload();

  const [fontsLoaded] = useFonts({
    InstrumentSans_500Medium,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  const fetchReports = async () => {
    try {
      const response = await fetch('/api/reports/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (response.ok) {
        const { reports: fetchedReports } = await response.json();
        setReports(fetchedReports || []);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setSelectedFile(result.assets[0]);
        setShowUploadModal(true);
      }
    } catch (error) {
      console.error('Error picking document:', error);
    }
  };

  const handleUploadReport = async () => {
    if (!selectedFile || !reportTitle || !reportType) {
      return;
    }

    setUploading(true);
    try {
      // Upload file
      const { url } = await upload(selectedFile.uri);

      // Create report
      const response = await fetch('/api/reports/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          fileUrl: url,
          title: reportTitle,
          reportType,
          specialty: specialty || null,
          language: 'en'
        })
      });

      if (response.ok) {
        const { report } = await response.json();
        
        // Process the report with AI
        if (selectedFile.mimeType === 'application/pdf' || selectedFile.mimeType?.startsWith('image/')) {
          // In production, you'd extract text from PDF/image using OCR
          // For now, we'll simulate with a placeholder
          await fetch('/api/reports/process', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reportId: report.id,
              rawText: `Sample medical report text for ${reportTitle}`
            })
          });
        }

        setShowUploadModal(false);
        setSelectedFile(null);
        setReportTitle('');
        setReportType('');
        setSpecialty('');
        fetchReports();
      }
    } catch (error) {
      console.error('Error uploading report:', error);
    } finally {
      setUploading(false);
    }
  };

  if (!fontsLoaded || loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  const getStatusIcon = (status) => {
    if (status === 'completed') return <CheckCircle size={20} color={colors.success} />;
    if (status === 'processing') return <Clock size={20} color={colors.warning} />;
    return <AlertCircle size={20} color={colors.error} />;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={{ paddingHorizontal: 16, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Text
          style={{
            fontFamily: 'InstrumentSans_500Medium',
            fontSize: 32,
            color: colors.text,
            marginBottom: 8,
          }}
        >
          Medical Reports
        </Text>
        <Text
          style={{
            fontFamily: 'Inter_400Regular',
            fontSize: 14,
            color: colors.textSecondary,
          }}
        >
          {reports.length} report{reports.length !== 1 ? 's' : ''} uploaded
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 16 }}>
          <TouchableOpacity
            onPress={handlePickDocument}
            style={{
              backgroundColor: colors.primaryButton,
              borderRadius: 16,
              padding: 20,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Upload size={24} color={colors.primaryButtonText} />
            <Text
              style={{
                fontFamily: 'Inter_600SemiBold',
                fontSize: 16,
                color: colors.primaryButtonText,
                marginLeft: 12,
              }}
            >
              Upload New Report
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          {reports.length === 0 ? (
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                padding: 32,
                alignItems: 'center',
              }}
            >
              <FileText size={64} color={colors.textSecondary} />
              <Text
                style={{
                  fontFamily: 'Inter_600SemiBold',
                  fontSize: 18,
                  color: colors.text,
                  marginTop: 16,
                  textAlign: 'center',
                }}
              >
                No Reports Yet
              </Text>
              <Text
                style={{
                  fontFamily: 'Inter_400Regular',
                  fontSize: 14,
                  color: colors.textSecondary,
                  marginTop: 8,
                  textAlign: 'center',
                  lineHeight: 20,
                }}
              >
                Upload your first medical report to get AI-powered insights in plain language
              </Text>
            </View>
          ) : (
            reports.map((report) => (
              <TouchableOpacity
                key={report.id}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      backgroundColor: colors.cardPrimary,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                    }}
                  >
                    <FileText size={24} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: 'Inter_600SemiBold',
                        fontSize: 16,
                        color: colors.text,
                        marginBottom: 4,
                      }}
                    >
                      {report.title}
                    </Text>
                    <Text
                      style={{
                        fontFamily: 'Inter_400Regular',
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginBottom: 8,
                      }}
                    >
                      {report.report_type} • {new Date(report.upload_date).toLocaleDateString()}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {getStatusIcon(report.status)}
                      <Text
                        style={{
                          fontFamily: 'Inter_500Medium',
                          fontSize: 12,
                          color: colors.textSecondary,
                          marginLeft: 6,
                        }}
                      >
                        {report.status === 'completed' ? 'Processed' : report.status === 'processing' ? 'Processing...' : 'Error'}
                      </Text>
                    </View>
                  </View>
                </View>
                {report.simplified_summary && (
                  <View
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTopWidth: 1,
                      borderTopColor: colors.border,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: 'Inter_400Regular',
                        fontSize: 14,
                        color: colors.text,
                        lineHeight: 20,
                      }}
                      numberOfLines={3}
                    >
                      {report.simplified_summary}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showUploadModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUploadModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingTop: 20,
              paddingBottom: insets.bottom + 20,
              paddingHorizontal: 16,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <Text
                style={{
                  fontFamily: 'Inter_600SemiBold',
                  fontSize: 20,
                  color: colors.text,
                  flex: 1,
                }}
              >
                Upload Report
              </Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)}>
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {selectedFile && (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 12,
                  marginBottom: 16,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'Inter_500Medium',
                    fontSize: 14,
                    color: colors.text,
                  }}
                >
                  {selectedFile.name}
                </Text>
              </View>
            )}

            <TextInput
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 16,
                fontFamily: 'Inter_400Regular',
                fontSize: 16,
                color: colors.text,
                marginBottom: 12,
              }}
              placeholder="Report Title"
              placeholderTextColor={colors.textTertiary}
              value={reportTitle}
              onChangeText={setReportTitle}
            />

            <TextInput
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 16,
                fontFamily: 'Inter_400Regular',
                fontSize: 16,
                color: colors.text,
                marginBottom: 12,
              }}
              placeholder="Report Type (e.g., Blood Test, MRI)"
              placeholderTextColor={colors.textTertiary}
              value={reportType}
              onChangeText={setReportType}
            />

            <TextInput
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 16,
                fontFamily: 'Inter_400Regular',
                fontSize: 16,
                color: colors.text,
                marginBottom: 20,
              }}
              placeholder="Specialty (Optional, e.g., Cardiology)"
              placeholderTextColor={colors.textTertiary}
              value={specialty}
              onChangeText={setSpecialty}
            />

            <TouchableOpacity
              onPress={handleUploadReport}
              disabled={uploading || !reportTitle || !reportType}
              style={{
                backgroundColor: uploading || !reportTitle || !reportType ? colors.surfaceSecondary : colors.primaryButton,
                borderRadius: 12,
                padding: 16,
                alignItems: 'center',
              }}
            >
              {uploading ? (
                <ActivityIndicator color={colors.primaryButtonText} />
              ) : (
                <Text
                  style={{
                    fontFamily: 'Inter_600SemiBold',
                    fontSize: 16,
                    color: colors.primaryButtonText,
                  }}
                >
                  Upload & Process
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
