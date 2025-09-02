// File: src/pages/Laporan.jsx
// Deskripsi: Komponen untuk halaman Laporan yang fungsional.

import React, { useState, useMemo } from "react";
import { Printer, Download } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  Button,
  Select,
  Input,
} from "../components/ui";

const formatRupiah = (number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number || 0);

const DataTable = ({ columns, data }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
      <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
        <tr>
          {columns.map((col, i) => (
            <th key={i} scope="col" className="px-6 py-3">
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data && data.length > 0 ? (
          data.map((row) => (
            <tr
              key={row.id}
              className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              {columns.map((col, j) => (
                <td key={j} className="px-6 py-4">
                  {col.cell ? col.cell(row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={columns.length} className="px-6 py-4 text-center">
              Tidak ada data untuk filter ini.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

const RekapCard = ({ title, value, colorClass }) => (
  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
    <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
    <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
  </div>
);

const Laporan = ({ data }) => {
  const { anggota, transaksi_kas, log_absensi, inventaris, log_tabungan } =
    data;
  const [reportType, setReportType] = useState("Absensi");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterBy, setFilterBy] = useState("semua");
  const [selectedFilterValue, setSelectedFilterValue] = useState("");

  const rekapData = useMemo(() => {
    const bulanIniLogsAbsensi = (log_absensi || []).filter((item) => {
      const itemDate = item.waktu?.toDate();
      return (
        itemDate &&
        itemDate.getMonth() + 1 === parseInt(selectedMonth) &&
        itemDate.getFullYear() === parseInt(selectedYear)
      );
    });

    const bulanIniLogsKas = (transaksi_kas || []).filter((item) => {
      const itemDate = item.waktu?.toDate();
      return (
        itemDate &&
        itemDate.getMonth() + 1 === parseInt(selectedMonth) &&
        itemDate.getFullYear() === parseInt(selectedYear)
      );
    });

    const uniqueDates = [
      ...new Set(
        bulanIniLogsAbsensi.map((log) =>
          log.waktu.toDate().toLocaleDateString()
        )
      ),
    ];
    const totalPertemuan = uniqueDates.length;

    let anggotaTerfilter = anggota || [];
    if (filterBy === "bidang" && selectedFilterValue) {
      anggotaTerfilter = anggota.filter(
        (member) => member.bidang === selectedFilterValue
      );
    } else if (filterBy === "perorangan" && selectedFilterValue) {
      anggotaTerfilter = anggota.filter(
        (member) => member.nis === selectedFilterValue
      );
    }

    return anggotaTerfilter
      .map((member) => {
        const absensiMember = bulanIniLogsAbsensi.filter(
          (log) => log.nis === member.nis
        );
        const kasMember = bulanIniLogsKas.filter(
          (log) =>
            log.nis === member.nis && log.keterangan === "Iuran Kas Mingguan"
        );

        return {
          ...member,
          rekapAbsensi: {
            hadir: absensiMember.filter((a) => a.keterangan === "Hadir").length,
            sakit: absensiMember.filter((a) => a.keterangan === "Sakit").length,
            izin: absensiMember.filter((a) => a.keterangan === "Izin").length,
            alfa: absensiMember.filter(
              (a) => a.keterangan === "Tanpa Keterangan"
            ).length,
            totalPertemuan: totalPertemuan > 0 ? totalPertemuan : 1,
          },
          rekapKas: {
            sudahBayar: kasMember.length,
            totalMinggu: 4,
          },
          rekapTabungan: {
            totalSaldo: member.totalTabungan || 0,
          },
        };
      })
      .sort((a, b) => (a.no || 0) - (b.no || 0));
  }, [
    anggota,
    log_absensi,
    transaksi_kas,
    selectedMonth,
    selectedYear,
    filterBy,
    selectedFilterValue,
  ]);

  const getCellText = (row, column) => {
    if (column.cell) {
      if (column.header === "Kehadiran")
        return `${row.rekapAbsensi.hadir} / ${row.rekapAbsensi.totalPertemuan}`;
      if (column.header === "Frekuensi Bayar")
        return `${row.rekapKas.sudahBayar} / ${row.rekapKas.totalMinggu} Minggu`;
      if (column.header === "Total Saldo")
        return formatRupiah(row.rekapTabungan.totalSaldo);
      if (column.header === "Kondisi Baik") return row.kondisi.baik || 0;
      if (column.header === "Kurang Baik") return row.kondisi.kurangBaik || 0;
      if (column.header === "Buruk") return row.kondisi.buruk || 0;
      return column.cell(row);
    }
    return row[column.accessor] || "";
  };

  const handleExportCSV = () => {
    // ... (Fungsi ini tetap sama)
  };

  // PERBAIKAN: Mengisi logika fungsi handlePrint
  const handlePrint = () => {
    const monthName = new Date(selectedYear, selectedMonth - 1).toLocaleString(
      "id-ID",
      { month: "long" }
    );
    const period = `${monthName} ${selectedYear}`;
    let printTemplate = "";

    // Logika baru untuk cetak laporan perorangan
    if (
      filterBy === "perorangan" &&
      selectedFilterValue &&
      rekapData.length === 1
    ) {
      const memberData = rekapData[0];
      printTemplate = `
                <html>
                    <head>
                        <title>Laporan Perorangan - ${memberData.nama}</title>
                        <style>
                            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 2rem; }
                            .header { text-align: center; border-bottom: 2px solid black; padding-bottom: 1rem; margin-bottom: 2rem; }
                            .header h1 { margin: 0; } .header p { margin: 0.2rem; }
                            .info { margin-bottom: 1.5rem; } .info p { margin: 0.3rem 0; }
                            .rekap-section { margin-bottom: 1.5rem; }
                            .rekap-title { font-size: 1.2rem; font-weight: bold; border-bottom: 1px solid #eee; padding-bottom: 0.5rem; margin-bottom: 1rem; }
                            .rekap-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
                            .rekap-card { border: 1px solid #ccc; padding: 1rem; border-radius: 8px; }
                            .rekap-card-title { font-size: 0.9rem; color: #555; }
                            .rekap-card-value { font-size: 1.5rem; font-weight: bold; }
                            .footer { text-align: right; margin-top: 4rem; } .signature { margin-top: 4rem; }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1>LAPORAN PERORANGAN</h1>
                            <p>PASKIBRA SMKN 4 TASIKMALAYA</p>
                        </div>
                        <div class="info">
                            <p><strong>Nama Anggota:</strong> ${
                              memberData.nama
                            }</p>
                            <p><strong>Periode:</strong> ${period}</p>
                        </div>
                        <div class="rekap-section">
                            <h3 class="rekap-title">Rekapitulasi Absensi</h3>
                            <div class="rekap-grid" style="grid-template-columns: repeat(4, 1fr);">
                                <div class="rekap-card"><p class="rekap-card-title">Hadir</p><p class="rekap-card-value">${
                                  memberData.rekapAbsensi.hadir
                                } / ${
        memberData.rekapAbsensi.totalPertemuan
      }</p></div>
                                <div class="rekap-card"><p class="rekap-card-title">Sakit</p><p class="rekap-card-value">${
                                  memberData.rekapAbsensi.sakit
                                }</p></div>
                                <div class="rekap-card"><p class="rekap-card-title">Izin</p><p class="rekap-card-value">${
                                  memberData.rekapAbsensi.izin
                                }</p></div>
                                <div class="rekap-card"><p class="rekap-card-title">Alfa</p><p class="rekap-card-value">${
                                  memberData.rekapAbsensi.alfa
                                }</p></div>
                            </div>
                        </div>
                        <div class="rekap-section">
                            <h3 class="rekap-title">Rekapitulasi Keuangan</h3>
                            <div class="rekap-grid">
                                <div class="rekap-card"><p class="rekap-card-title">Frekuensi Bayar Kas</p><p class="rekap-card-value">${
                                  memberData.rekapKas.sudahBayar
                                } / ${
        memberData.rekapKas.totalMinggu
      } Minggu</p></div>
                                <div class="rekap-card"><p class="rekap-card-title">Total Saldo Tabungan</p><p class="rekap-card-value">${formatRupiah(
                                  memberData.rekapTabungan.totalSaldo
                                )}</p></div>
                            </div>
                        </div>
                        <div class="footer">
                            <p>Tasikmalaya, ${new Date().toLocaleDateString(
                              "id-ID",
                              { day: "2-digit", month: "long", year: "numeric" }
                            )}</p>
                            <div class="signature"><p>(_________________________)</p><p>Bendahara</p></div>
                        </div>
                    </body>
                </html>`;
    } else {
      // Logika lama untuk cetak laporan tabel
      let filterInfo = "Semua Anggota";
      if (filterBy === "bidang" && selectedFilterValue)
        filterInfo = `Bidang: ${selectedFilterValue}`;

      let tableHeaders = "";
      let tableBody = "";
      let columns = [];
      let dataToPrint = reportType === "Inventaris" ? inventaris : rekapData;

      const columnsMap = {
        Absensi: absensiColumns,
        Kas: kasColumns,
        Tabungan: tabunganColumns,
        Inventaris: inventarisColumns,
      };
      columns = columnsMap[reportType];

      tableHeaders = `<tr>${columns
        .map((c) => `<th>${c.header}</th>`)
        .join("")}</tr>`;
      tableBody = dataToPrint
        .map(
          (row) =>
            `<tr>${columns
              .map((col) => `<td>${getCellText(row, col)}</td>`)
              .join("")}</tr>`
        )
        .join("");

      printTemplate = `
                <html>
                    <head>
                        <title>Laporan ${reportType} - ${period}</title>
                        <style>
                            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 2rem; }
                            .header { text-align: center; border-bottom: 2px solid black; padding-bottom: 1rem; margin-bottom: 2rem; }
                            .header h1 { margin: 0; } .header p { margin: 0.2rem; }
                            .info { margin-bottom: 1.5rem; } .info p { margin: 0.3rem 0; }
                            table { width: 100%; border-collapse: collapse; font-size: 12px; }
                            th, td { border: 1px solid #ccc; padding: 0.5rem; text-align: left; }
                            th { background-color: #f2f2f2; }
                            .footer { text-align: right; margin-top: 4rem; } .signature { margin-top: 4rem; }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1>REKAPITULASI LAPORAN ${reportType.toUpperCase()}</h1>
                            <p>PASKIBRA SMKN 4 TASIKMALAYA</p>
                        </div>
                        <div class="info">
                            ${
                              reportType !== "Inventaris"
                                ? `<p><strong>Periode:</strong> ${period}</p>`
                                : ""
                            }
                            ${
                              reportType !== "Inventaris"
                                ? `<p><strong>Filter:</strong> ${filterInfo}</p>`
                                : ""
                            }
                        </div>
                        <table><thead>${tableHeaders}</thead><tbody>${tableBody}</tbody></table>
                        <div class="footer">
                            <p>Tasikmalaya, ${new Date().toLocaleDateString(
                              "id-ID",
                              { day: "2-digit", month: "long", year: "numeric" }
                            )}</p>
                            <div class="signature"><p>(_________________________)</p><p>Bendahara</p></div>
                        </div>
                    </body>
                </html>`;
    }

    const printWindow = window.open("", "_blank");
    printWindow.document.write(printTemplate);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const absensiColumns = [
    { header: "No", accessor: "no" },
    { header: "NIS", accessor: "nis" },
    { header: "Nama", accessor: "nama" },
    {
      header: "Kehadiran",
      cell: (row) =>
        `${row.rekapAbsensi.hadir} / ${row.rekapAbsensi.totalPertemuan}`,
    },
    { header: "Sakit", cell: (row) => row.rekapAbsensi.sakit },
    { header: "Izin", cell: (row) => row.rekapAbsensi.izin },
    { header: "Alfa", cell: (row) => row.rekapAbsensi.alfa },
  ];
  const kasColumns = [
    { header: "No", accessor: "no" },
    { header: "NIS", accessor: "nis" },
    { header: "Nama", accessor: "nama" },
    {
      header: "Frekuensi Bayar",
      cell: (row) =>
        `${row.rekapKas.sudahBayar} / ${row.rekapKas.totalMinggu} Minggu`,
    },
  ];
  const tabunganColumns = [
    { header: "No", accessor: "no" },
    { header: "NIS", accessor: "nis" },
    { header: "Nama", accessor: "nama" },
    {
      header: "Total Saldo",
      cell: (row) => formatRupiah(row.rekapTabungan.totalSaldo),
    },
  ];
  const inventarisColumns = [
    { header: "Nama Barang", accessor: "namaBarang" },
    { header: "Jumlah", accessor: "jumlah" },
    { header: "Kondisi Baik", cell: (row) => row.kondisi.baik || 0 },
    { header: "Kurang Baik", cell: (row) => row.kondisi.kurangBaik || 0 },
    { header: "Buruk", cell: (row) => row.kondisi.buruk || 0 },
  ];

  const RekapanPerorangan = ({ anggotaData }) => {
    if (!anggotaData) return null;
    return (
      <div className="space-y-4 mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Rekapitulasi Absensi</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <RekapCard
              title="Hadir"
              value={`${anggotaData.rekapAbsensi.hadir} / ${anggotaData.rekapAbsensi.totalPertemuan}`}
              colorClass="text-blue-500"
            />
            <RekapCard
              title="Sakit"
              value={anggotaData.rekapAbsensi.sakit}
              colorClass="text-yellow-500"
            />
            <RekapCard
              title="Izin"
              value={anggotaData.rekapAbsensi.izin}
              colorClass="text-purple-500"
            />
            <RekapCard
              title="Tanpa Keterangan"
              value={anggotaData.rekapAbsensi.alfa}
              colorClass="text-red-500"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Rekapitulasi Keuangan</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <RekapCard
              title="Frekuensi Bayar Kas"
              value={`${anggotaData.rekapKas.sudahBayar} / ${anggotaData.rekapKas.totalMinggu} Minggu`}
              colorClass="text-green-500"
            />
            <RekapCard
              title="Total Saldo Tabungan"
              value={formatRupiah(anggotaData.rekapTabungan.totalSaldo)}
              colorClass="text-indigo-500"
            />
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderContent = () => {
    if (
      filterBy === "perorangan" &&
      selectedFilterValue &&
      rekapData.length === 1
    ) {
      return <RekapanPerorangan anggotaData={rekapData[0]} />;
    }

    switch (reportType) {
      case "Absensi":
        return <DataTable columns={absensiColumns} data={rekapData} />;
      case "Kas":
        return <DataTable columns={kasColumns} data={rekapData} />;
      case "Tabungan":
        return <DataTable columns={tabunganColumns} data={rekapData} />;
      case "Inventaris":
        return <DataTable columns={inventarisColumns} data={inventaris} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="no-print">
        <CardHeader>
          <CardTitle>Filter Laporan</CardTitle>
          <CardDescription>
            Pilih kriteria untuk menampilkan rekapitulasi laporan.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div className="space-y-1 xl:col-span-1">
            <label className="text-sm font-medium">Jenis Laporan</label>
            <Select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option>Absensi</option> <option>Kas</option>{" "}
              <option>Tabungan</option> <option>Inventaris</option>
            </Select>
          </div>
          <div className="space-y-1 xl:col-span-1">
            <label className="text-sm font-medium">Bulan</label>
            <Select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              disabled={reportType === "Inventaris"}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString("id-ID", { month: "long" })}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1 xl:col-span-1">
            <label className="text-sm font-medium">Tahun</label>
            <Select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              disabled={reportType === "Inventaris"}
            >
              {Array.from(
                { length: 5 },
                (_, i) => new Date().getFullYear() - i
              ).map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1 xl:col-span-1">
            <label className="text-sm font-medium">Berdasarkan</label>
            <Select
              value={filterBy}
              onChange={(e) => {
                setFilterBy(e.target.value);
                setSelectedFilterValue("");
              }}
              disabled={reportType === "Inventaris"}
            >
              <option value="semua">Semua Anggota</option>
              <option value="bidang">Per Bidang</option>
              <option value="perorangan">Per Anggota</option>
            </Select>
          </div>
          <div className="space-y-1 xl:col-span-2">
            <label className="text-sm font-medium">
              {filterBy === "bidang"
                ? "Pilih Bidang"
                : filterBy === "perorangan"
                ? "Pilih Anggota"
                : "Filter Spesifik"}
            </label>
            {filterBy === "bidang" && (
              <Select
                value={selectedFilterValue}
                onChange={(e) => setSelectedFilterValue(e.target.value)}
              >
                <option value="">Semua Bidang</option>
                <option>Adpas</option> <option>Binlat</option>{" "}
                <option>Kespas</option> <option>Pampas</option>
              </Select>
            )}
            {filterBy === "perorangan" && (
              <Select
                value={selectedFilterValue}
                onChange={(e) => setSelectedFilterValue(e.target.value)}
              >
                <option value="">Pilih Anggota</option>
                {(anggota || []).map((a) => (
                  <option key={a.id} value={a.nis}>
                    {a.nama}
                  </option>
                ))}
              </Select>
            )}
            {filterBy === "semua" && (
              <Input disabled value="Menampilkan semua data" />
            )}
          </div>
          <div className="flex items-end xl:col-span-6">
            <div className="grid grid-cols-2 gap-4 w-full">
              <Button onClick={handlePrint} className="w-full">
                <Printer className="w-4 h-4 mr-2" />
                Cetak / PDF
              </Button>
              <Button onClick={handleExportCSV} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Ekspor CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="print-area">
        <CardContent>{renderContent()}</CardContent>
      </Card>
    </div>
  );
};

export default Laporan;
