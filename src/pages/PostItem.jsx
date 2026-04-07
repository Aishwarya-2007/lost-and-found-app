import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, X } from 'lucide-react';
import { api } from '../api/mockApi';
import { useAuth } from '../context/AuthContext';

export default function PostItem() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('lost');
  const [tagsParam, setTagsParam] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('status', status);
      formData.append('tags', tagsParam);
      if (imageFile) {
        formData.append('image', imageFile);
      }
      
      const newItem = await api.createItem(formData);
      navigate(`/item/${newItem.id}`);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Post an Item</h1>
        <p className="text-slate-600">Help the community by reporting a lost or found item.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Status Toggle */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Item Status</label>
            <div className="flex gap-4">
              <label className={`flex-1 relative border-2 rounded-xl p-4 cursor-pointer transition-all ${status === 'lost' ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-slate-300'}`}>
                <input type="radio" name="status" value="lost" checked={status === 'lost'} onChange={(e) => setStatus(e.target.value)} className="sr-only" />
                <div className="text-center">
                  <p className={`font-bold text-lg ${status === 'lost' ? 'text-red-700' : 'text-slate-500'}`}>Lost It</p>
                  <p className="text-sm text-slate-500 mt-1">I am looking for this item</p>
                </div>
              </label>
              <label className={`flex-1 relative border-2 rounded-xl p-4 cursor-pointer transition-all ${status === 'found' ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-slate-300'}`}>
                <input type="radio" name="status" value="found" checked={status === 'found'} onChange={(e) => setStatus(e.target.value)} className="sr-only" />
                <div className="text-center">
                  <p className={`font-bold text-lg ${status === 'found' ? 'text-green-700' : 'text-slate-500'}`}>Found It</p>
                  <p className="text-sm text-slate-500 mt-1">I am holding this item</p>
                </div>
              </label>
            </div>
          </div>

          {/* Core Info */}
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Title</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Blue Hydroflask"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe the item, where it was lost/found, and any unique features..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tags</label>
              <input
                type="text"
                value={tagsParam}
                onChange={(e) => setTagsParam(e.target.value)}
                placeholder="e.g. bottle, blue, hydroflask (comma separated)"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Photo</label>
            <div className="mt-2 flex justify-center rounded-xl border border-dashed border-slate-300 px-6 py-10 bg-slate-50 hover:bg-slate-100 transition-colors relative overflow-hidden group">
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="relative text-center z-10 flex flex-col items-center">
                    <button 
                      type="button" 
                      onClick={() => setImagePreview(null)}
                      className="mb-3 p-2 bg-white/80 backdrop-blur rounded-full text-slate-700 shadow-sm hover:text-red-500 transition-colors"
                    >
                      <X size={20} />
                    </button>
                    <p className="text-sm font-medium text-slate-900 bg-white/80 backdrop-blur px-3 py-1 rounded-full">Change image</p>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <ImagePlus className="mx-auto h-12 w-12 text-slate-300" aria-hidden="true" />
                  <div className="mt-4 flex text-sm leading-6 text-slate-600 justify-center">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer rounded-md font-semibold text-indigo-600 focus-within:outline-none hover:text-indigo-500"
                    >
                      <span>Upload a file</span>
                      <input id="file-upload" name="file-upload" type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs leading-5 text-slate-500 mt-1">PNG, JPG up to 5MB</p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
              className="px-6 py-3 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center shadow-lg shadow-indigo-600/20"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
