import { useState } from 'react';
import { AddItemForm } from './components/AddItemForm';
import { ShoppingItem } from './components/ShoppingItem';
import { ShoppingStats } from './components/ShoppingStats';
import { FilterPanel } from './components/FilterPanel';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Toaster } from './components/ui/sonner';
import { Filter, Plus, ShoppingBag, CheckCircle, X } from 'lucide-react';

interface ShoppingItemType {
  id: string;
  itemName: string;
  image: string;
  storeName: string;
  category: string;
  city: string;
  region: string;
  forWhom: string;
  priceReal: number;
  priceYen: number;
  priceDollar: number;
  purchased: boolean;
}

export default function App() {
  const [items, setItems] = useState<ShoppingItemType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ShoppingItemType | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    city: '',
    region: '',
    forWhom: ''
  });

  const addItem = (newItem: Omit<ShoppingItemType, 'id' | 'purchased'>) => {
    const item: ShoppingItemType = {
      ...newItem,
      id: Date.now().toString(),
      purchased: false
    };
    setItems(prev => [item, ...prev]);
    setShowForm(false);
  };

  const updateItem = (updatedItem: Omit<ShoppingItemType, 'id' | 'purchased'>) => {
    if (!editingItem) return;
    
    setItems(prev => prev.map(item => 
      item.id === editingItem.id 
        ? { ...updatedItem, id: editingItem.id, purchased: item.purchased }
        : item
    ));
    setEditingItem(null);
  };

  const togglePurchased = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, purchased: !item.purchased } : item
    ));
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const startEditing = (item: ShoppingItemType) => {
    setEditingItem(item);
    setShowForm(false);
  };

  const cancelEditing = () => {
    setEditingItem(null);
  };

  // Filter logic
  const applyFilters = (itemList: ShoppingItemType[]) => {
    return itemList.filter(item => {
      return (
        (filters.category === '' || item.category === filters.category) &&
        (filters.city === '' || item.city === filters.city) &&
        (filters.region === '' || item.region.toLowerCase().includes(filters.region.toLowerCase())) &&
        (filters.forWhom === '' || item.forWhom.toLowerCase().includes(filters.forWhom.toLowerCase()))
      );
    });
  };

  const filteredItems = applyFilters(items);
  const allItems = filteredItems;
  const pendingItems = filteredItems.filter(item => !item.purchased);
  const purchasedItems = filteredItems.filter(item => item.purchased);

  const hasActiveFilters = filters.category || filters.city || filters.region || filters.forWhom;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto px-3 py-4 max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-2">Lista de Compras - Japão 🇯🇵</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie seus itens com conversão Real/Yen/Dólar
          </p>
        </div>

        <ShoppingStats items={items} />

        <div className="mb-4">
          {!showForm && !editingItem ? (
            <div className="space-y-3">
              <Button 
                onClick={() => setShowForm(true)}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                size="lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Novo Item
              </Button>
              
              {items.length > 0 && (
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex-1"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Filtros {hasActiveFilters && '(ativo)'}
                  </Button>
                  {hasActiveFilters && (
                    <Button 
                      variant="outline" 
                      onClick={() => setFilters({ category: '', city: '', region: '', forWhom: '' })}
                      size="sm"
                      className="px-3"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <AddItemForm 
                onAddItem={editingItem ? updateItem : addItem}
                editingItem={editingItem}
                isEditing={!!editingItem}
              />
              <Button 
                variant="outline" 
                onClick={editingItem ? cancelEditing : () => setShowForm(false)}
                className="w-full"
              >
                Cancelar
              </Button>
            </div>
          )}
        </div>

        {showFilters && items.length > 0 && (
          <div className="mb-4">
            <FilterPanel 
              filters={filters}
              onFiltersChange={setFilters}
              items={items}
            />
          </div>
        )}

        {items.length > 0 ? (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="all" className="text-xs">
                Todos ({allItems.length})
              </TabsTrigger>
              <TabsTrigger value="pending" className="text-xs">
                Pendentes ({pendingItems.length})
              </TabsTrigger>
              <TabsTrigger value="purchased" className="text-xs">
                Comprados ({purchasedItems.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              <div className="grid grid-cols-2 gap-3">
                {allItems.map(item => (
                  <ShoppingItem
                    key={item.id}
                    {...item}
                    onTogglePurchased={togglePurchased}
                    onDelete={deleteItem}
                    onEdit={startEditing}
                  />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="pending" className="mt-4">
              {pendingItems.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {pendingItems.map(item => (
                    <ShoppingItem
                      key={item.id}
                      {...item}
                      onTogglePurchased={togglePurchased}
                      onDelete={deleteItem}
                      onEdit={startEditing}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">Nenhum item pendente</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="purchased" className="mt-4">
              {purchasedItems.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {purchasedItems.map(item => (
                    <ShoppingItem
                      key={item.id}
                      {...item}
                      onTogglePurchased={togglePurchased}
                      onDelete={deleteItem}
                      onEdit={startEditing}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">Nenhum item comprado ainda</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-8">
            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
              <ShoppingBag className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">Sua lista está vazia</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Adicione seu primeiro item de compra
            </p>
            <Button onClick={() => setShowForm(true)} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Primeiro Item
            </Button>
          </div>
        )}
      </div>
      <Toaster />
    </div>
  );
}