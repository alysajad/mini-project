import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sparkles, Eye, Camera, Image as ImageIcon, ArrowRight, RotateCcw } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import tw from '../lib/tailwind';
import { api } from '../services/api';
import { FabricAnalysisResult } from '../types/Fabric';
import { WashCycle } from '../types/Cycle';
import FabricCard from '../components/FabricCard';
import CycleCard from '../components/CycleCard';

type PipelineStage = 'idle' | 'picking' | 'analyzing' | 'predicting' | 'done' | 'error';

export default function FabricAnalysisScreen() {
  const insets = useSafeAreaInsets();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FabricAnalysisResult | null>(null);
  const [cycle, setCycle] = useState<WashCycle | null>(null);
  const [stage, setStage] = useState<PipelineStage>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pickImage = async (useCamera: boolean) => {
    try {
      // Request permissions
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Camera access is needed to take photos.');
          return;
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Gallery access is needed to select photos.');
          return;
        }
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.8,
          });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        runPipeline(asset.uri, asset.fileName || 'clothing.jpg');
      }
    } catch (err) {
      console.error('Image picker error:', err);
      Alert.alert('Error', 'Failed to open image picker.');
    }
  };

  const runPipeline = async (uri: string, filename: string) => {
    setStage('analyzing');
    setErrorMsg(null);
    setAnalysis(null);
    setCycle(null);

    try {
      // Step 1: API-1 (Fabric Detection)
      setStage('analyzing');
      const pipelineResult = await api.fullPipeline(uri, filename);

      setAnalysis(pipelineResult.fabricResult);

      // Step 2: API-2 results already in pipeline
      setStage('predicting');
      setCycle(pipelineResult.washCycle);

      // Update recommended cycle name based on API-2 result
      if (pipelineResult.washCycle.agitationPattern) {
        setAnalysis(prev => prev ? {
          ...prev,
          recommendedCycle: `${pipelineResult.washCycle.agitationPattern} Wash — ${pipelineResult.washCycle.temperature}°C`,
        } : prev);
      }

      setStage('done');
    } catch (err: any) {
      console.error('Pipeline error:', err);
      setStage('error');
      setErrorMsg(err.message || 'Analysis failed');
    }
  };

  const reset = () => {
    setImageUri(null);
    setAnalysis(null);
    setCycle(null);
    setStage('idle');
    setErrorMsg(null);
  };

  const isLoading = stage === 'analyzing' || stage === 'predicting';

  return (
    <ScrollView
      style={tw`flex-1 bg-surface`}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 100 }}
    >
      <View style={tw`p-5`}>
        {/* Header */}
        <View style={tw`flex-row items-center gap-3 mb-2`}>
          <View style={tw`bg-primary/10 p-2.5 rounded-xl`}>
            <Eye size={22} color="#2A7FFF" />
          </View>
          <View>
            <Text style={tw`text-2xl font-bold text-gray-800`}>Fabric Analysis</Text>
            <Text style={tw`text-gray-400 text-xs`}>AI Vision Detection — API Pipeline</Text>
          </View>
        </View>

        {/* Image Picker Buttons */}
        {stage === 'idle' && !imageUri && (
          <View style={tw`mt-5`}>
            <Text style={tw`text-sm font-bold text-gray-600 mb-3`}>
              Upload a clothing image to start analysis
            </Text>
            <View style={tw`flex-row gap-3`}>
              <TouchableOpacity
                onPress={() => pickImage(true)}
                style={tw`flex-1 bg-primary py-4 rounded-2xl flex-row items-center justify-center gap-2`}
              >
                <Camera size={20} color="white" />
                <Text style={tw`text-white font-bold text-base`}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => pickImage(false)}
                style={tw`flex-1 bg-white border-2 border-primary py-4 rounded-2xl flex-row items-center justify-center gap-2`}
              >
                <ImageIcon size={20} color="#2A7FFF" />
                <Text style={tw`text-primary font-bold text-base`}>Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Selected Image Preview */}
        {imageUri && (
          <View style={tw`mt-4`}>
            <Image
              source={{ uri: imageUri }}
              style={tw`w-full h-48 rounded-2xl`}
              resizeMode="cover"
            />
            {stage === 'done' && (
              <TouchableOpacity
                onPress={reset}
                style={tw`mt-3 bg-gray-100 py-3 rounded-2xl flex-row items-center justify-center gap-2`}
              >
                <RotateCcw size={16} color="#64748B" />
                <Text style={tw`text-gray-600 font-bold text-sm`}>Analyze Another</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Pipeline Progress */}
        {isLoading && (
          <View style={tw`mt-6 items-center py-8 bg-white rounded-2xl`}>
            <ActivityIndicator size="large" color="#2A7FFF" />
            <Text style={tw`text-primary font-bold mt-4 text-base`}>
              {stage === 'analyzing' ? '📸 Identifying Fabric...' : '🔧 Predicting Wash Params...'}
            </Text>
            <Text style={tw`text-gray-400 text-xs mt-1`}>
              {stage === 'analyzing' ? 'API-1: Gemini Vision Analysis' : 'API-2: Washing Parameter Prediction'}
            </Text>

            {/* Pipeline Steps */}
            <View style={tw`flex-row items-center mt-5 gap-2`}>
              <View style={tw`items-center`}>
                <View style={[
                  tw`w-8 h-8 rounded-full items-center justify-center`,
                  { backgroundColor: stage === 'analyzing' ? '#2A7FFF' : '#00C9A7' }
                ]}>
                  <Text style={tw`text-white font-bold text-xs`}>1</Text>
                </View>
                <Text style={tw`text-xs text-gray-500 mt-1`}>Fabric</Text>
              </View>
              <ArrowRight size={16} color="#CBD5E1" />
              <View style={tw`items-center`}>
                <View style={[
                  tw`w-8 h-8 rounded-full items-center justify-center`,
                  { backgroundColor: stage === 'predicting' ? '#2A7FFF' : '#E2E8F0' }
                ]}>
                  <Text style={[tw`font-bold text-xs`, { color: stage === 'predicting' ? '#FFF' : '#94A3B8' }]}>2</Text>
                </View>
                <Text style={tw`text-xs text-gray-500 mt-1`}>Wash</Text>
              </View>
            </View>
          </View>
        )}

        {/* Error State */}
        {stage === 'error' && (
          <View style={tw`mt-5 bg-red-50 border border-red-200 rounded-2xl p-4`}>
            <Text style={tw`text-red-600 font-bold`}>Analysis Failed</Text>
            <Text style={tw`text-red-500 text-sm mt-1`}>{errorMsg}</Text>
            <TouchableOpacity onPress={reset} style={tw`mt-3`}>
              <Text style={tw`text-primary font-bold`}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Results */}
        {analysis && stage === 'done' && (
          <>
            {/* Dominant Fabric Banner */}
            {analysis.fabrics.length > 0 && (
              <View style={tw`bg-primary/8 border border-primary/20 rounded-2xl p-4 my-4 flex-row items-center gap-3`}>
                <Sparkles size={20} color="#2A7FFF" />
                <View style={tw`flex-1`}>
                  <Text style={tw`text-primary font-bold`}>Dominant Fabric</Text>
                  <Text style={tw`text-gray-600 text-sm`}>
                    {analysis.fabrics[0].name} — {Math.round(analysis.fabrics[0].confidence * 100)}% confidence
                  </Text>
                </View>
              </View>
            )}

            {/* Recommended Cycle Name */}
            <View style={tw`bg-secondary/10 border border-secondary/20 rounded-2xl p-4 mb-5`}>
              <Text style={tw`text-gray-500 text-xs font-medium uppercase tracking-wider`}>
                Recommended Cycle
              </Text>
              <Text style={tw`text-gray-800 text-lg font-bold mt-1`}>
                {analysis.recommendedCycle}
              </Text>
            </View>

            {/* Fabric List */}
            <Text style={tw`text-lg font-bold text-gray-800 mb-3`}>Detected Fabrics</Text>
            {analysis.fabrics.map((fabric, index) => (
              <FabricCard
                key={`${fabric.name}-${index}`}
                fabric={fabric}
                isDominant={index === 0}
              />
            ))}

            {/* Cycle Parameters */}
            {cycle && (
              <View style={tw`mt-5`}>
                <CycleCard cycle={cycle} title="AI Predicted Wash Params" />
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}
