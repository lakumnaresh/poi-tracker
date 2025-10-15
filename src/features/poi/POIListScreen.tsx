import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Card, Title, Paragraph, Button, Portal, Dialog, TextInput } from 'react-native-paper';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPOIs, deletePOI, updatePOI } from './poiSlice';
import { PointOfInterest } from '../../shared/types';
import { AppDispatch, RootState } from '../../shared/store';

const POIListScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const pois = useSelector((state: RootState) => state.poi.items);
  const loading = useSelector((state: RootState) => state.poi.loading);

  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [editedPOI, setEditedPOI] = useState<PointOfInterest | null>(null);
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');

  useEffect(() => {
    dispatch(fetchPOIs());
  }, [dispatch]);

  const handleDelete = (id: string) => {
    dispatch(deletePOI(id));
  };

  const handleEdit = (poi: PointOfInterest) => {
    setEditedPOI(poi);
    setEditedName(poi.name);
    setEditedDescription(poi.description);
    setEditDialogVisible(true);
  };

  const handleSaveEdit = () => {
    if (editedPOI && editedName && editedDescription) {
      dispatch(updatePOI({
        ...editedPOI,
        name: editedName,
        description: editedDescription,
      }));
      setEditDialogVisible(false);
      setEditedPOI(null);
      setEditedName('');
      setEditedDescription('');
    }
  };

  const renderItem = ({ item }: { item: PointOfInterest }) => (
    <Card style={styles.card}>
      <Card.Content>
        <Title>{item.name}</Title>
        <Paragraph>{item.description}</Paragraph>
        <Paragraph>
          Location: {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
        </Paragraph>
      </Card.Content>
      <Card.Actions>
        <Button onPress={() => handleEdit(item)}>Edit</Button>
        <Button onPress={() => handleDelete(item.id)}>
          <MaterialIcons name="delete" size={24} color="#000" />
        </Button>
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={pois}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={() => dispatch(fetchPOIs())}
      />

      <Portal>
        <Dialog visible={editDialogVisible} onDismiss={() => setEditDialogVisible(false)}>
          <Dialog.Title>Edit POI</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Name"
              value={editedName}
              onChangeText={setEditedName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Description"
              value={editedDescription}
              onChangeText={setEditedDescription}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleSaveEdit}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 10,
  },
});


export default POIListScreen;