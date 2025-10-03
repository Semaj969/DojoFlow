import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Upload, Video, FileText, Image, Play, Download, Search, Filter } from "lucide-react";

export default function Media() {
  const [typeFilter, setTypeFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const { toast } = useToast();

  const { data: media, isLoading } = useQuery({
    queryKey: ['/api/media'],
    queryFn: async () => {
      const res = await fetch('/api/media', {
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch media');
      }
      
      return res.json();
    },
  });

  const { data: programs } = useQuery({
    queryKey: ['/api/programs'],
  });

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'video':
        return Video;
      case 'document':
        return FileText;
      case 'image':
        return Image;
      default:
        return FileText;
    }
  };

  const getMediaTypeBadge = (type: string) => {
    switch (type) {
      case 'video':
        return <Badge className="bg-chart-1 text-chart-1-foreground">Video</Badge>;
      case 'document':
        return <Badge className="bg-chart-2 text-chart-2-foreground">Document</Badge>;
      case 'image':
        return <Badge className="bg-chart-3 text-chart-3-foreground">Image</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  const getProgramName = (programId: string) => {
    const program = programs?.find((p: any) => p.id === programId);
    return program?.name || 'All Programs';
  };

  const filteredMedia = media?.filter((item: any) => {
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesProgram = programFilter === 'all' || item.programId === programFilter;
    const matchesSearch = searchTerm === '' || 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesType && matchesProgram && matchesSearch;
  }) || [];

  const handleUpload = () => {
    // In a real implementation, this would open a file upload dialog
    // and handle the upload to Azure Blob Storage
    toast({
      title: "Upload Feature",
      description: "Media upload functionality will be implemented with Azure Blob Storage integration.",
    });
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar 
          title="Media Library" 
          subtitle="Manage training videos, documents, and images"
          action={
            <Button onClick={handleUpload} data-testid="button-upload-media">
              <Upload className="h-4 w-4 mr-2" />
              Upload Media
            </Button>
          }
        />
        
        <div className="p-6 space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search media by title or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-media"
                  />
                </div>
                
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full md:w-48" data-testid="select-type-filter">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="video">Videos</SelectItem>
                    <SelectItem value="document">Documents</SelectItem>
                    <SelectItem value="image">Images</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={programFilter} onValueChange={setProgramFilter}>
                  <SelectTrigger className="w-full md:w-48" data-testid="select-program-filter">
                    <SelectValue placeholder="Filter by program" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Programs</SelectItem>
                    {programs?.map((program: any) => (
                      <SelectItem key={program.id} value={program.id}>
                        {program.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Media Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="animate-pulse space-y-4">
                      <div className="aspect-video bg-muted rounded-lg"></div>
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-full"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredMedia.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredMedia.map((item: any) => {
                const Icon = getMediaIcon(item.type);
                
                return (
                  <Card 
                    key={item.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    data-testid={`media-item-${item.id}`}
                  >
                    <CardContent className="p-4">
                      {/* Media Thumbnail/Preview */}
                      <div className="aspect-video bg-muted rounded-lg mb-4 flex items-center justify-center relative group">
                        <Icon className="w-12 h-12 text-muted-foreground" />
                        {item.type === 'video' && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                            <Play className="w-8 h-8 text-white" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          {getMediaTypeBadge(item.type)}
                        </div>
                      </div>
                      
                      {/* Media Info */}
                      <div className="space-y-2">
                        <h3 className="font-semibold text-sm line-clamp-2">{item.title}</h3>
                        
                        {item.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {item.description}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>
                            {item.programId ? getProgramName(item.programId) : 'All Programs'}
                          </span>
                          <span>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        
                        {item.visibility !== 'all' && (
                          <Badge variant="outline" className="text-xs">
                            {item.visibility === 'program' ? 'Program Only' : 'Rank Specific'}
                          </Badge>
                        )}
                      </div>
                      
                      {/* Actions */}
                      <div className="flex gap-2 mt-4">
                        {item.type === 'video' ? (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            data-testid={`button-play-${item.id}`}
                          >
                            <Play className="w-4 h-4 mr-1" />
                            Play
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            data-testid={`button-download-${item.id}`}
                          >
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          data-testid={`button-edit-${item.id}`}
                        >
                          Edit
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                {searchTerm || typeFilter !== 'all' || programFilter !== 'all' ? (
                  <>
                    <Filter className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">No media found</h3>
                    <p className="text-muted-foreground mb-4">
                      No media matches your current filters. Try adjusting your search criteria.
                    </p>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setSearchTerm("");
                        setTypeFilter("all");
                        setProgramFilter("all");
                      }}
                      data-testid="button-clear-filters"
                    >
                      Clear Filters
                    </Button>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">No media uploaded</h3>
                    <p className="text-muted-foreground mb-4">
                      Start building your media library by uploading training videos and documents.
                    </p>
                    <Button onClick={handleUpload} data-testid="button-upload-first-media">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload First Media
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Media Stats */}
          {filteredMedia.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-chart-1">
                    {media?.filter((item: any) => item.type === 'video').length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Videos</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-chart-2">
                    {media?.filter((item: any) => item.type === 'document').length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Documents</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-chart-3">
                    {media?.filter((item: any) => item.type === 'image').length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Images</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">
                    {media?.length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Items</div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
